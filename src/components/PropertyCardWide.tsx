"use client";

import Link from "next/link";
import {
  formatPropertyAddress,
  getTenantStatusLabels,
  propertyTitle,
  type ApplicationWithProperty,
  type Property,
} from "@/lib/types";
import { formatRelativeTime } from "@/lib/format";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNow } from "@/hooks/useNow";
import { Pill } from "@/components/ui/Pill";

// The feed's full-width listing card (design artboard 03): a tall tinted
// photo tile on the left, and on the right the title, an oversized price,
// a three-up fact strip and the primary action. Distinct from the compact
// grid card (PropertyCard) used on /browse and for sibling units.
const TILE_TINTS = ["bg-accent", "bg-good-bg", "bg-accent-soft"];

export function PropertyCardWide({
  property,
  application,
  index = 0,
  isSaved,
  onToggleSave,
}: {
  property: Property;
  application?: ApplicationWithProperty | null;
  index?: number;
  isSaved?: boolean;
  onToggleSave?: () => void;
}) {
  const { t } = useLanguage();
  const now = useNow();
  const statusLabels = getTenantStatusLabels(t);
  const ageMs = now - property.createdAt;
  const badge =
    ageMs < 24 * 60 * 60 * 1000
      ? t("propertyCard.new")
      : ageMs < 7 * 24 * 60 * 60 * 1000
        ? t("propertyCard.justPosted")
        : null;

  const availableLabel = property.availableFrom
    ? new Date(property.availableFrom).toLocaleDateString(undefined, { day: "numeric", month: "short" })
    : "—";

  return (
    <article className="flex flex-col gap-6 sm:flex-row sm:gap-8">
      <div
        className={`relative flex h-[220px] w-full shrink-0 items-center justify-center rounded-[28px] sm:w-[300px] ${
          TILE_TINTS[index % TILE_TINTS.length]
        }`}
      >
        <span className="flex h-28 w-28 items-center justify-center rounded-full bg-white/55">
          <svg viewBox="0 0 24 24" fill="none" stroke="#2B4A33" strokeWidth="1.3" className="h-10 w-10">
            <path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
            <path d="M9.5 21v-6h5v6" />
          </svg>
        </span>
        {badge && (
          <span className="absolute left-4 top-4">
            <Pill tone="dark">{badge}</Pill>
          </span>
        )}
        {onToggleSave && (
          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={isSaved}
            aria-label={t("propertyCard.save")}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand shadow-warm-sm"
          >
            <svg
              viewBox="0 0 20 20"
              fill={isSaved ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-4 w-4"
            >
              <path d="M10 17s-6.5-4.2-6.5-9A3.9 3.9 0 0110 5.5 3.9 3.9 0 0116.5 8c0 4.8-6.5 9-6.5 9z" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Link href={`/apply/${property.id}`} className="text-[22px] font-bold text-ink hover:text-brand">
            {propertyTitle(property)}
          </Link>
          <span className="flex items-center gap-1.5 text-sm text-muted">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
              <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            {formatPropertyAddress(property)}
            {property.ownerDisplayName ? ` · ${property.ownerDisplayName}` : ""}
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-[15px] font-bold text-muted-strong">CHF</span>
          <span className="font-display text-[52px] font-extrabold leading-none text-brand">
            {property.rent.toLocaleString("de-CH")}.–
          </span>
          <span className="text-sm text-muted">{t("propertyCard.perMonth")}</span>
        </div>

        <div className="flex flex-wrap gap-8 border-y border-line py-3.5">
          <Fact value={`${property.sizeSqm} m²`} label={t("propertyDetail.livingSpace")} />
          <Fact value={String(property.rooms)} label={t("propertyCard.rooms")} />
          <Fact value={availableLabel} label={t("feed.available")} />
        </div>

        {application ? (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface px-4 py-3 text-sm">
            <span className="text-ink">
              ✓ {t("propertyCard.applied")} {formatRelativeTime(application.createdAt, now)} ·{" "}
              {statusLabels[application.status]}
            </span>
            <Link
              href="/tenant/profile?tab=my-applications"
              className="ml-auto whitespace-nowrap font-bold text-brand"
            >
              {t("propertyCard.track")} →
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/apply/${property.id}`}
              className="flex h-13 items-center gap-2.5 rounded-full bg-brand px-7 text-[15px] font-extrabold text-white transition hover:bg-brand-hover"
            >
              {t("propertyCard.applyOneClick")}
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                <path d="M4 10h11M11 5.5 15.5 10 11 14.5" />
              </svg>
            </Link>
            <Link href={`/apply/${property.id}`} className="text-sm font-bold text-muted-strong hover:text-ink">
              {t("feed.viewDetails")}
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <span className="flex flex-col gap-0.5">
      <span className="font-display text-[26px] font-extrabold leading-none text-ink">{value}</span>
      <span className="text-xs text-muted">{label}</span>
    </span>
  );
}
