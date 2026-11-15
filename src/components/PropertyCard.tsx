import Link from "next/link";
import {
  formatPropertyAddress,
  propertyTitle,
  type ApplicationWithProperty,
  type Property,
} from "@/lib/types";
import { formatCHF, formatRelativeTime } from "@/lib/format";
import { ImagePlaceholder } from "@/components/ImagePlaceholder";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNow } from "@/hooks/useNow";
import { getTenantStatusLabels } from "@/lib/types";

interface PropertyCardProps {
  property: Property;
  href: string;
  application?: ApplicationWithProperty | null;
  isSaved?: boolean;
  onToggleSave?: () => void;
}

export function PropertyCard({ property, href, application, isSaved, onToggleSave }: PropertyCardProps) {
  const { t } = useLanguage();
  const statusLabels = getTenantStatusLabels(t);
  const now = useNow();
  const ageMs = now - property.createdAt;
  const badge = ageMs < 24 * 60 * 60 * 1000 ? t("propertyCard.new") : ageMs < 7 * 24 * 60 * 60 * 1000 ? t("propertyCard.justPosted") : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-warm-sm">
      <div className="relative">
        <ImagePlaceholder label={t("propertyCard.listingPhoto")} className="h-40 w-full" />
        {badge && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-ink">
            {badge}
          </span>
        )}
        {onToggleSave && (
          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={isSaved}
            aria-label={t("propertyCard.save")}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-surface text-ink shadow-warm-sm"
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

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-ink">{propertyTitle(property)}</h3>
          <span className="whitespace-nowrap text-right text-sm">
            <span className="font-semibold text-ink">{formatCHF(property.rent)}</span>
            <br />
            <span className="text-xs text-muted">{t("propertyCard.perMonth")}</span>
          </span>
        </div>
        <p className="mt-0.5 text-sm text-muted">{formatPropertyAddress(property)}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-line px-2 py-0.5 text-xs text-ink">
            {property.rooms} {t("propertyCard.rooms")}
          </span>
          <span className="rounded-full border border-line px-2 py-0.5 text-xs text-ink">
            {property.sizeSqm} m²
          </span>
          {property.features?.[0] && (
            <span className="rounded-full border border-line px-2 py-0.5 text-xs text-ink">
              {property.features[0]}
            </span>
          )}
          <span className="rounded-full border border-line px-2 py-0.5 text-xs text-ink">
            {t("propertyCard.from")} {property.availableFrom}
          </span>
        </div>

        {property.ownerDisplayName && (
          <div className="mt-3 flex items-center gap-2 text-xs text-muted">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-bg text-[10px] font-semibold text-ink">
              {property.ownerDisplayName.slice(0, 2).toUpperCase()}
            </span>
            {property.ownerDisplayName} · {formatRelativeTime(property.createdAt, now)}
          </div>
        )}

        <div className="mt-4">
          {application ? (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-bg px-3 py-2 text-xs">
              <span className="text-ink">
                ✓ {t("propertyCard.applied")} {formatRelativeTime(application.createdAt, now)} ·{" "}
                {statusLabels[application.status]}
              </span>
              <Link href="/tenant/profile?tab=my-applications" className="whitespace-nowrap font-semibold text-ink">
                {t("propertyCard.track")} →
              </Link>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link
                href={`/requestdate/${property.id}`}
                className="flex-1 rounded-full border border-line bg-surface px-3 py-2 text-center text-sm font-medium text-ink transition hover:bg-bg"
              >
                {t("propertyCard.viewing")}
              </Link>
              <Link
                href={href}
                className="flex-1 rounded-full bg-ink px-3 py-2 text-center text-sm font-medium text-white transition hover:bg-accent-ink"
              >
                {t("propertyCard.applyOneClick")}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
