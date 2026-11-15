"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { setReferences, setRentalHistory, updateUserProfile } from "@/lib/user";
import { resyncTenantSnapshot } from "@/lib/application";
import { formatApproxDuration } from "@/lib/format";
import { useNow } from "@/hooks/useNow";
import { StatTile } from "@/components/ui/StatTile";
import { PillButton } from "@/components/ui/PillButton";
import type { ReferenceEntry, RentalHistoryEntry } from "@/lib/types";

const inputClass =
  "w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none";

// Design artboard 04: Overview facts, About me, Rental history,
// References. "What I'm looking for" lives in the shell's right rail.
export function ProfileTab() {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const now = useNow();

  const [about, setAbout] = useState(profile?.about || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!user || !profile) return null;

  async function handleSaveAbout(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await updateUserProfile(user!.uid, { about });
      await resyncTenantSnapshot(user!.uid, { ...profile!, about });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  const yearsHere = formatApproxDuration(profile.applicationForm?.currentAddress?.livingSince, now);
  const household = profile.applicationForm?.household?.adults
    ? t("profileTab.adultsCount", { count: String(profile.applicationForm.household.adults) })
    : "—";
  const occupation = profile.applicationForm?.employment?.status || profile.jobTitle || "—";
  const worksFromHome = profile.worksFromHome ? t(`profileTab.worksFromHome.${profile.worksFromHome}`) : "—";
  const smoker = profile.smoker === undefined ? "—" : profile.smoker ? t("common.yes") : t("common.no");
  const pets =
    profile.applicationForm?.household?.pets === undefined
      ? "—"
      : profile.applicationForm.household.pets
        ? t("common.yes")
        : t("common.no");

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-[30px] font-extrabold text-brand">{t("profileTab.overview")}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <StatTile label={t("profileTab.rentalHistory")} value={yearsHere ?? "—"} />
          <StatTile label={t("profileTab.household")} value={household} />
          <StatTile label={t("profileTab.occupation")} value={occupation} />
          <StatTile label={t("profileTab.worksFromHome")} value={worksFromHome} />
          <StatTile label={t("profileTab.smoker")} value={smoker} />
          <StatTile label={t("profileTab.pets")} value={pets} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-[30px] font-extrabold text-brand">{t("tenantProfile.aboutMeTitle")}</h2>
        <form onSubmit={handleSaveAbout} className="flex flex-col gap-3">
          <textarea
            rows={4}
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            className={`${inputClass} leading-relaxed`}
          />
          <div className="flex items-center gap-3">
            <PillButton type="submit" size="sm" disabled={saving}>
              {saving ? t("common.saving") : t("common.save")}
            </PillButton>
            {saved && <span className="text-sm text-good">{t("common.saved")}</span>}
          </div>
        </form>
      </section>

      <RentalHistorySection uid={user.uid} entries={profile.rentalHistory ?? []} />
      <ReferencesSection uid={user.uid} entries={profile.references ?? []} />
    </div>
  );
}

function RentalHistorySection({ uid, entries }: { uid: string; entries: RentalHistoryEntry[] }) {
  const { t } = useLanguage();
  const [adding, setAdding] = useState(false);
  const [address, setAddress] = useState("");
  const [period, setPeriod] = useState("");
  const [landlordName, setLandlordName] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await setRentalHistory(uid, [
        ...entries,
        { address, period, landlordName: landlordName || undefined, note: note || undefined },
      ]);
      setAddress("");
      setPeriod("");
      setLandlordName("");
      setNote("");
      setAdding(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[30px] font-extrabold text-brand">
          {t("profileTab.rentalHistorySection")}
        </h2>
        <AddButton label={t("profileTab.addRentalHistory")} onClick={() => setAdding((v) => !v)} />
      </div>

      <div className="flex flex-col">
        {entries.map((entry, index) => (
          <div key={index} className="flex items-start gap-3 border-b border-line py-4 last:border-0">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-brand">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5">
                <path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-ink">{entry.address}</p>
              <p className="text-[13px] text-muted">
                {[entry.period, entry.landlordName].filter(Boolean).join(" · ")}
              </p>
              {entry.note && <p className="mt-1 text-[13px] text-body">✓ {entry.note}</p>}
            </div>
            <button
              type="button"
              onClick={() => setRentalHistory(uid, entries.filter((_, i) => i !== index))}
              className="text-xs text-muted hover:text-danger"
            >
              {t("common.remove")}
            </button>
          </div>
        ))}
        {entries.length === 0 && !adding && <p className="text-sm text-muted">{t("profileTab.noRentalHistory")}</p>}
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="flex flex-col gap-2 rounded-[20px] bg-surface p-4">
          <input required placeholder={t("profileTab.rentalHistoryAddress")} value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} />
          <input required placeholder={t("profileTab.rentalHistoryPeriod")} value={period} onChange={(e) => setPeriod(e.target.value)} className={inputClass} />
          <input placeholder={t("profileTab.rentalHistoryLandlord")} value={landlordName} onChange={(e) => setLandlordName(e.target.value)} className={inputClass} />
          <input placeholder={t("profileTab.rentalHistoryNote")} value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />
          <PillButton type="submit" size="sm" disabled={saving} className="self-start">
            {saving ? t("common.saving") : t("common.save")}
          </PillButton>
        </form>
      )}
    </section>
  );
}

function ReferencesSection({ uid, entries }: { uid: string; entries: ReferenceEntry[] }) {
  const { t } = useLanguage();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [roleOrRelation, setRoleOrRelation] = useState("");
  const [contact, setContact] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await setReferences(uid, [
        ...entries,
        { name, roleOrRelation, contact: contact || undefined, addedAt: Date.now() },
      ]);
      setName("");
      setRoleOrRelation("");
      setContact("");
      setAdding(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[30px] font-extrabold text-brand">{t("profileTab.references")}</h2>
        <AddButton label={t("profileTab.addReference")} onClick={() => setAdding((v) => !v)} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {entries.map((entry, index) => (
          <div key={index} className="flex items-start gap-3 rounded-[20px] bg-surface p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-brand">
              {entry.name.slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-ink">{entry.name}</p>
              <p className="text-[13px] text-muted">{entry.roleOrRelation}</p>
              <p className="mt-1 text-xs text-body">
                ✓ {t("profileTab.referenceAdded", { date: new Date(entry.addedAt).toLocaleDateString() })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReferences(uid, entries.filter((_, i) => i !== index))}
              className="text-xs text-muted hover:text-danger"
            >
              {t("common.remove")}
            </button>
          </div>
        ))}
        {entries.length === 0 && !adding && (
          <p className="text-sm text-muted sm:col-span-2">{t("profileTab.noReferences")}</p>
        )}
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="flex flex-col gap-2 rounded-[20px] bg-surface p-4">
          <input required placeholder={t("profileTab.referenceName")} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          <input required placeholder={t("profileTab.referenceRole")} value={roleOrRelation} onChange={(e) => setRoleOrRelation(e.target.value)} className={inputClass} />
          <input placeholder={t("profileTab.referenceContact")} value={contact} onChange={(e) => setContact(e.target.value)} className={inputClass} />
          <PillButton type="submit" size="sm" disabled={saving} className="self-start">
            {saving ? t("common.saving") : t("common.save")}
          </PillButton>
        </form>
      )}
    </section>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong bg-white text-lg text-brand transition hover:bg-surface"
    >
      +
    </button>
  );
}
