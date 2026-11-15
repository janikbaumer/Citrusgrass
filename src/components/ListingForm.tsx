"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { displayName } from "@/lib/types";
import type { Property, PropertyDetails, PropertyStatus, PropertyType } from "@/lib/types";
import { ImagePlaceholder } from "@/components/ImagePlaceholder";
import { PillButton } from "@/components/ui/PillButton";
import type { TranslationKey } from "@/lib/i18n/en";

// Design artboard 13, shared by the create and edit routes.
export interface ListingFormValues {
  title?: string;
  type: PropertyType;
  street: string;
  zipCode: string;
  city: string;
  rooms: number;
  sizeSqm: number;
  rent: number;
  additionalCosts: number;
  availableFrom: string;
  description?: string;
  isPubliclyListed?: boolean;
  status?: PropertyStatus;
  features: string[];
  details: PropertyDetails;
  floorPlanUrl?: string;
}

const TYPES: { value: PropertyType; labelKey: TranslationKey }[] = [
  { value: "room", labelKey: "property.typeRoom" },
  { value: "apartment", labelKey: "property.typeApartment" },
  { value: "house", labelKey: "property.typeHouse" },
  { value: "parking", labelKey: "property.typeParking" },
  { value: "storage", labelKey: "property.typeStorage" },
];

const FLOORS: TranslationKey[] = [
  "createListing.floorGround",
  "createListing.floor1",
  "createListing.floor2",
  "createListing.floor3",
  "createListing.floor4",
  "createListing.floor5plus",
];

const FEATURES: TranslationKey[] = [
  "createListing.featureBalcony",
  "createListing.featureLift",
  "createListing.featureGarage",
  "createListing.featureOutdoorParking",
  "createListing.featureCellar",
  "createListing.featureAttic",
  "createListing.featureDishwasher",
  "createListing.featureWashingMachine",
  "createListing.featureCableTv",
  "createListing.featureFibre",
  "createListing.featureGarden",
  "createListing.featureFireplace",
  "createListing.featurePets",
  "createListing.featureChildFriendly",
  "createListing.featureWheelchair",
  "createListing.featureQuiet",
];

const inputClass =
  "w-full rounded-xl border border-line-strong bg-white px-3 py-2.5 text-sm focus:border-brand focus:outline-none";

export function ListingForm({
  initial,
  submitLabel,
  onSubmit,
  showStatus = false,
}: {
  initial?: Partial<Property>;
  submitLabel: string;
  onSubmit: (values: ListingFormValues, postAs: "private" | "company") => Promise<void>;
  showStatus?: boolean;
}) {
  const { t } = useLanguage();
  const { profile } = useAuth();

  const [postAs, setPostAs] = useState<"private" | "company">(profile?.accountKind ?? "private");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [type, setType] = useState<PropertyType>(initial?.type ?? "apartment");
  const [street, setStreet] = useState(initial?.street ?? "");
  const [zipCode, setZipCode] = useState(initial?.zipCode ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [rooms, setRooms] = useState(initial?.rooms != null ? String(initial.rooms) : "");
  const [sizeSqm, setSizeSqm] = useState(initial?.sizeSqm != null ? String(initial.sizeSqm) : "");
  const [rent, setRent] = useState(initial?.rent != null ? String(initial.rent) : "");
  const [additionalCosts, setAdditionalCosts] = useState(
    initial?.additionalCosts != null ? String(initial.additionalCosts) : ""
  );
  const [availableFrom, setAvailableFrom] = useState(initial?.availableFrom ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [isPubliclyListed, setIsPubliclyListed] = useState(initial?.isPubliclyListed ?? true);
  const [status, setStatus] = useState<PropertyStatus>(initial?.status ?? "active");
  const [features, setFeatures] = useState<string[]>(initial?.features ?? []);
  const [details, setDetails] = useState<PropertyDetails>(initial?.details ?? {});
  const [floorPlanUrl, setFloorPlanUrl] = useState(initial?.floorPlanUrl ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function patchDetails(value: Partial<PropertyDetails>) {
    setDetails((prev) => ({ ...prev, ...value }));
  }

  function toggleFeature(feature: string) {
    setFeatures((prev) =>
      prev.includes(feature) ? prev.filter((f) => f !== feature) : [...prev, feature]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(
        {
          title: title || undefined,
          type,
          street,
          zipCode,
          city,
          rooms: Number(rooms),
          sizeSqm: Number(sizeSqm),
          rent: Number(rent),
          additionalCosts: Number(additionalCosts || 0),
          availableFrom,
          description,
          isPubliclyListed,
          status,
          features,
          details,
          floorPlanUrl: floorPlanUrl || undefined,
        },
        postAs
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    } finally {
      setSubmitting(false);
    }
  }

  const grossRent = Number(rent || 0) + Number(additionalCosts || 0);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Section title={t("createListing.postingAs")}>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["private", "company"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setPostAs(kind)}
              className={`flex items-center gap-3 rounded-[20px] border-2 p-4 text-left transition ${
                postAs === kind ? "border-brand bg-white" : "border-transparent bg-white hover:bg-surface"
              }`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-sm font-extrabold text-brand">
                {(kind === "company" && profile?.company?.legalName
                  ? profile.company.legalName
                  : profile
                    ? displayName(profile)
                    : "?"
                )
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="block font-bold text-ink">
                  {kind === "company" && profile?.company?.legalName
                    ? profile.company.legalName
                    : profile
                      ? displayName(profile)
                      : ""}
                </span>
                <span className="block text-xs text-muted">
                  {kind === "company" ? t("createListing.asCompanyHelp") : t("createListing.asPrivateHelp")}
                </span>
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section title={t("createListing.photos")}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ImagePlaceholder label={t("createListing.cover")} className="aspect-[4/3] rounded-[14px]" />
          <ImagePlaceholder label={t("createListing.add")} className="aspect-[4/3] rounded-[14px]" />
          <ImagePlaceholder label={t("createListing.add")} className="aspect-[4/3] rounded-[14px]" />
          <ImagePlaceholder label={t("createListing.add")} className="aspect-[4/3] rounded-[14px]" />
        </div>
        <p className="mt-2 text-xs text-muted">{t("createListing.photosHelp")}</p>
        <p className="mt-1 text-xs text-muted">{t("createListing.photosUnavailable")}</p>
        <label className="mt-3 block text-[13px] font-semibold text-body">
          {t("createListing.floorPlanUrl")}
          <input
            value={floorPlanUrl}
            onChange={(e) => setFloorPlanUrl(e.target.value)}
            placeholder="https://…"
            className={`${inputClass} mt-1.5`}
          />
        </label>
      </Section>

      <Section title={t("createListing.listingType")}>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setType(option.value)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                type === option.value
                  ? "bg-accent text-accent-ink"
                  : "border border-line-strong bg-white text-muted-strong hover:text-ink"
              }`}
            >
              {t(option.labelKey)}
            </button>
          ))}
        </div>
      </Section>

      <Section title={t("property.title")}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("property.titlePlaceholder")}
          className={inputClass}
        />
        <label className="mt-3 block text-[13px] font-semibold text-body">
          {t("property.description")}
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} mt-1.5`}
          />
        </label>
      </Section>

      <Section title={t("createListing.details")} hint={t("createListing.detailsHint")}>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t("property.street")}>
            <input required value={street} onChange={(e) => setStreet(e.target.value)} className={inputClass} />
          </Field>
          <Field label={t("property.zip")}>
            <input required value={zipCode} onChange={(e) => setZipCode(e.target.value)} className={inputClass} />
          </Field>
          <Field label={t("property.city")}>
            <input required value={city} onChange={(e) => setCity(e.target.value)} className={inputClass} />
          </Field>
          <Field label={t("property.rooms")}>
            <input required type="number" min="0" step="0.5" value={rooms} onChange={(e) => setRooms(e.target.value)} className={inputClass} />
          </Field>
          <Field label={t("createListing.livingSpace")}>
            <input required type="number" min="0" value={sizeSqm} onChange={(e) => setSizeSqm(e.target.value)} className={inputClass} />
          </Field>
          <Field label={t("createListing.usableArea")}>
            <input
              type="number"
              min="0"
              value={details.usableAreaSqm ?? ""}
              onChange={(e) => patchDetails({ usableAreaSqm: e.target.value ? Number(e.target.value) : undefined })}
              className={inputClass}
            />
          </Field>
          <Field label={t("propertyDetail.floor")}>
            <select
              value={details.floor ?? ""}
              onChange={(e) => patchDetails({ floor: e.target.value || undefined })}
              className={inputClass}
            >
              <option value="">—</option>
              {FLOORS.map((key) => (
                <option key={key} value={t(key)}>
                  {t(key)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("createListing.furnishing")}>
            <select
              value={details.furnishing ?? ""}
              onChange={(e) =>
                patchDetails({ furnishing: (e.target.value || undefined) as PropertyDetails["furnishing"] })
              }
              className={inputClass}
            >
              <option value="">—</option>
              <option value="unfurnished">{t("createListing.unfurnished")}</option>
              <option value="furnished">{t("createListing.furnished")}</option>
              <option value="partly">{t("createListing.partlyFurnished")}</option>
            </select>
          </Field>
          <Field label={t("createListing.yearBuilt")}>
            <input
              value={details.builtYear ?? ""}
              onChange={(e) => patchDetails({ builtYear: e.target.value || undefined })}
              className={inputClass}
            />
          </Field>
          <Field label={t("createListing.lastRenovation")}>
            <input
              value={details.lastRenovation ?? ""}
              onChange={(e) => patchDetails({ lastRenovation: e.target.value || undefined })}
              className={inputClass}
            />
          </Field>
          <Field label={t("property.availableFrom")}>
            <input required type="date" value={availableFrom} onChange={(e) => setAvailableFrom(e.target.value)} className={inputClass} />
          </Field>
          <Field label={t("createListing.term")}>
            <select
              value={details.term ?? ""}
              onChange={(e) => patchDetails({ term: (e.target.value || undefined) as PropertyDetails["term"] })}
              className={inputClass}
            >
              <option value="">—</option>
              <option value="open-ended">{t("applicationForm.openEnded")}</option>
              <option value="fixed">{t("applicationForm.fixedTerm")}</option>
            </select>
          </Field>
          <Field label={t("propertyDetail.heating")}>
            <input
              value={details.heating ?? ""}
              onChange={(e) => patchDetails({ heating: e.target.value || undefined })}
              className={inputClass}
            />
          </Field>
          <Field label={t("propertyDetail.orientation")}>
            <input
              value={details.orientation ?? ""}
              onChange={(e) => patchDetails({ orientation: e.target.value || undefined })}
              className={inputClass}
            />
          </Field>
          <Field label={t("propertyDetail.parking")}>
            <input
              value={details.parking ?? ""}
              onChange={(e) => patchDetails({ parking: e.target.value || undefined })}
              className={inputClass}
            />
          </Field>
        </div>
      </Section>

      <Section title={t("createListing.price")}>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t("createListing.netRent")}>
            <input required type="number" min="0" value={rent} onChange={(e) => setRent(e.target.value)} className={inputClass} />
          </Field>
          <Field label={t("createListing.extraCosts")}>
            <input type="number" min="0" value={additionalCosts} onChange={(e) => setAdditionalCosts(e.target.value)} className={inputClass} />
          </Field>
          <Field label={t("createListing.grossRent")}>
            <input readOnly value={grossRent || ""} className={`${inputClass} bg-surface text-muted`} />
          </Field>
          <Field label={t("createListing.deposit")}>
            <input
              type="number"
              min="0"
              value={details.deposit ?? ""}
              onChange={(e) => patchDetails({ deposit: e.target.value ? Number(e.target.value) : undefined })}
              className={inputClass}
            />
          </Field>
          <Field label={t("createListing.parkingPrice")}>
            <input
              type="number"
              min="0"
              value={details.parkingPrice ?? ""}
              onChange={(e) => patchDetails({ parkingPrice: e.target.value ? Number(e.target.value) : undefined })}
              className={inputClass}
            />
          </Field>
          <Field label={t("createListing.noticePeriod")}>
            <input
              value={details.noticePeriod ?? ""}
              onChange={(e) => patchDetails({ noticePeriod: e.target.value || undefined })}
              className={inputClass}
            />
          </Field>
        </div>
      </Section>

      <Section title={t("property.features")}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {FEATURES.map((key) => {
            const label = t(key);
            const checked = features.includes(label);
            return (
              <label
                key={key}
                className={`flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition ${
                  checked ? "bg-accent-soft font-semibold text-brand" : "bg-white text-body hover:bg-surface"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleFeature(label)}
                  className="accent-brand"
                />
                {label}
              </label>
            );
          })}
        </div>
      </Section>

      <Section title={t("createListing.visibility")}>
        {showStatus && (
          <div className="mb-3 flex flex-wrap gap-2">
            {(["draft", "active", "reserved", "rented"] as PropertyStatus[]).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatus(value)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                  status === value
                    ? "bg-accent text-accent-ink"
                    : "border border-line-strong bg-white text-muted-strong hover:text-ink"
                }`}
              >
                {t(`property.status_${value}` as TranslationKey)}
              </button>
            ))}
          </div>
        )}
        <label className="flex items-start gap-3 rounded-xl bg-white px-4 py-3">
          <input
            type="checkbox"
            checked={isPubliclyListed}
            onChange={(e) => setIsPubliclyListed(e.target.checked)}
            className="mt-0.5 accent-brand"
          />
          <span className="text-sm text-ink">
            <span className="block font-bold">{t("property.publiclyListed")}</span>
            <span className="block text-xs text-muted">{t("property.publiclyListedHelp")}</span>
          </span>
        </label>
      </Section>

      {error && <p className="text-sm text-danger">{error}</p>}

      <PillButton type="submit" disabled={submitting} size="lg" className="self-start">
        {submitting ? t("common.saving") : submitLabel}
      </PillButton>
    </form>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[28px] bg-surface p-6">
      <h2 className="font-display text-xl font-extrabold text-brand">{title}</h2>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-[13px] font-semibold text-body">
      {label}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
