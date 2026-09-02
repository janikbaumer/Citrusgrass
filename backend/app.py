import os
import re
import smtplib
from datetime import datetime, timezone
from email.mime.text import MIMEText
from zoneinfo import ZoneInfo

import firebase_admin
from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from firebase_admin import auth, credentials, firestore
from pydantic import BaseModel

load_dotenv()

SERVICE_ACCOUNT_PATH = os.environ.get(
    "FIREBASE_SERVICE_ACCOUNT_PATH", "citrusgrass_service_account.json"
)
firebase_admin.initialize_app(credentials.Certificate(SERVICE_ACCOUNT_PATH))
db = firestore.client()

SMTP_HOST = os.environ["SMTP_HOST"]
SMTP_PORT = int(os.environ.get("SMTP_PORT", "587"))
SMTP_USERNAME = os.environ["SMTP_USERNAME"]
SMTP_PASSWORD = os.environ["SMTP_PASSWORD"]
SMTP_FROM = os.environ.get("SMTP_FROM", SMTP_USERNAME)

app = FastAPI()

ZURICH = ZoneInfo("Europe/Zurich")

WEEKDAYS = {
    "en": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    "de": ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
}
MONTHS = {
    "en": [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ],
    "de": [
        "Jan", "Feb", "Mär", "Apr", "Mai", "Jun",
        "Jul", "Aug", "Sep", "Okt", "Nov", "Dez",
    ],
}

TEMPLATES = {
    "en": {
        "subject": "Your viewing at {address} has been cancelled",
        "body": (
            "Hi {first_name},\n\n"
            "Unfortunately the landlord has cancelled the viewing you booked "
            "for {time} at {address}.\n\n"
            "We're sorry for the inconvenience - feel free to check the "
            "listing again in case a new time is published.\n\n"
            "- Citrusgrass"
        ),
    },
    "de": {
        "subject": "Deine Besichtigung bei {address} wurde abgesagt",
        "body": (
            "Hallo {first_name}\n\n"
            "Leider hat der Vermieter die von dir gebuchte Besichtigung am "
            "{time} bei {address} abgesagt.\n\n"
            "Das tut uns leid - schau gerne wieder im Inserat vorbei, falls "
            "ein neuer Termin veröffentlicht wird.\n\n"
            "- Citrusgrass"
        ),
    },
}


def format_viewing_time(start_ms: int, end_ms: int, lang: str) -> str:
    start = datetime.fromtimestamp(start_ms / 1000, tz=timezone.utc).astimezone(ZURICH)
    end = datetime.fromtimestamp(end_ms / 1000, tz=timezone.utc).astimezone(ZURICH)
    weekday = WEEKDAYS[lang][start.weekday()]
    month = MONTHS[lang][start.month - 1]
    day_month = f"{start.day}. {month}" if lang == "de" else f"{start.day} {month}"
    return f"{weekday}, {day_month}, {start:%H:%M}–{end:%H:%M}"


def send_email(to: str, first_name: str, address: str, start_ms: int, end_ms: int, lang: str) -> None:
    template = TEMPLATES.get(lang, TEMPLATES["en"])
    time_str = format_viewing_time(start_ms, end_ms, lang)
    subject = template["subject"].format(address=address)
    body = template["body"].format(first_name=first_name, time=time_str, address=address)

    message = MIMEText(body, "plain", "utf-8")
    message["Subject"] = subject
    message["From"] = SMTP_FROM
    message["To"] = to

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
        server.starttls()
        server.login(SMTP_USERNAME, SMTP_PASSWORD)
        server.send_message(message)


EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class WaitlistRequest(BaseModel):
    email: str


@app.post("/waitlist-signup")
def waitlist_signup(payload: WaitlistRequest):
    email = payload.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Invalid email address")

    # Doc ID is the email itself, so a repeat signup just overwrites
    # createdAt instead of creating duplicate entries - no query needed to
    # dedupe. Public, unauthenticated endpoint (the coming-soon page has no
    # signed-in user) - written via the Admin SDK so no Firestore rule
    # needs to allow public writes to this collection at all.
    db.collection("waitlist").document(email).set(
        {"email": email, "createdAt": datetime.now(timezone.utc).isoformat()}
    )
    return {"ok": True}


class NotifyRequest(BaseModel):
    propertyId: str
    slotId: str


@app.post("/notify-viewing-cancelled")
def notify_viewing_cancelled(payload: NotifyRequest, authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")

    try:
        decoded = auth.verify_id_token(authorization.removeprefix("Bearer "))
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

    uid = decoded["uid"]

    property_ref = db.collection("properties").document(payload.propertyId)
    property_doc = property_ref.get()
    if not property_doc.exists or property_doc.get("ownerId") != uid:
        raise HTTPException(status_code=403, detail="Not the owner of this property")

    property_data = property_doc.to_dict()
    address = f"{property_data['street']}, {property_data['zipCode']} {property_data['city']}"

    applications = (
        db.collection("applications")
        .where("propertyId", "==", payload.propertyId)
        .where("viewingSlotId", "==", payload.slotId)
        .stream()
    )

    notified = 0
    failed = 0
    for application in applications:
        data = application.to_dict()
        tenant = data.get("tenant") or {}
        tenant_email = tenant.get("email")

        # Marks the application cancelled regardless of email outcome - the
        # slot is being deleted either way once this endpoint returns 200,
        # so the tenant's dashboard must stop showing it as a live booking
        # even if the email below fails or there's no address on file.
        application.reference.update({"viewingCancelled": True})

        if not tenant_email:
            continue

        user_doc = db.collection("users").document(data["tenantId"]).get()
        lang = (user_doc.to_dict() or {}).get("preferredLanguage", "en") if user_doc.exists else "en"

        try:
            send_email(
                to=tenant_email,
                first_name=tenant.get("firstName", ""),
                address=address,
                start_ms=data["viewingStartTime"],
                end_ms=data["viewingEndTime"],
                lang=lang,
            )
            notified += 1
        except Exception:
            failed += 1

    return {"notified": notified, "failed": failed}
