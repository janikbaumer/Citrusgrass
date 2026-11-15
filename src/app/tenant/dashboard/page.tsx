"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTenantApplications } from "@/hooks/useTenantApplications";
import { useNow } from "@/hooks/useNow";
import { getProperty } from "@/lib/property";
import { markListingsSeen, toggleSavedProperty } from "@/lib/user";
import { formatRelativeTime, getTimeOfDayGreetingKey } from "@/lib/format";
import {
  formatPropertyAddress,
  getTenantStatusLabels,
  type ApplicationWithProperty,
  type Property,
  type PropertyType,
} from "@/lib/types";
import { PropertyCardWide } from "@/components/PropertyCardWide";
import { MockMapBand } from "@/components/MockMapPanel";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Pill } from "@/components/ui/Pill";
import { EmptyStateIllustration } from "@/components/illustrations/EmptyStateIllustration";
import type { TranslationKey } from "@/lib/i18n/en";

const TYPE_OPTIONS: { value: PropertyType | ""; labelKey: TranslationKey }[] = [
  { value: "", labelKey: "feed.anyType" },
  { value: "apartment", labelKey: "property.typeApartment" },
  { value: "house", labelKey: "property.typeHouse" },
  { value: "room", labelKey: "property.typeRoom" },
  { value: "parking", labelKey: "property.typeParking" },
  { value: "storage", labelKey: "property.typeStorage" },
];

const ROOM_OPTIONS = ["2", "3", "4", "5", "6"];
const PRICE_OPTIONS = ["500", "750", "1000", "1250", "1500", "2000", "2500", "3000"];

export default function TenantDashboardPage() {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const now = useNow();
  const applications = useTenantApplications(user?.uid);

  const [properties, setProperties] = useState<Property[] | null>(null);
  const [whereValue, setWhereValue] = useState("");
  const [type, setType] = useState<PropertyType | "">("");
  const [minRooms, setMinRooms] = useState("");
  const [minRent, setMinRent] = useState("");
  const [listingIdInput, setListingIdInput] = useState("");
  const [listingIdError, setListingIdError] = useState(false);

  // Prefill the rooms filter from saved search preferences the first time
  // they load, without fighting later edits - the render-time "adjust
  // state when an external value changes" pattern, not an effect.
  const prefsMinRooms = profile?.searchPreferences?.minRooms;
  const [syncedMinRooms, setSyncedMinRooms] = useState(prefsMinRooms);
  if (prefsMinRooms !== syncedMinRooms) {
    setSyncedMinRooms(prefsMinRooms);
    if (prefsMinRooms) setMinRooms(String(prefsMinRooms));
  }

  useEffect(() => {
    const q = query(
      collection(db, "properties"),
      where("isPubliclyListed", "==", true),
      where("status", "==", "active"),
      orderBy("createdAt", "desc")
    );
    getDocs(q).then((snapshot) => {
      setProperties(
        snapshot.docs.map((docSnapshot) => ({
          id: docSnapshot.id,
          ...(docSnapshot.data() as Omit<Property, "id">),
        }))
      );
    });
  }, []);

  // Captured once at mount, before markListingsSeen() below bumps the live
  // profile value - otherwise AuthContext's profile listener updates
  // lastSeenListingsAt to "now" within a moment of the page loading and the
  // "new since last visit" count immediately drops to 0. The layout only
  // renders this page once the profile has loaded, so it's set here.
  const [lastSeenBaseline] = useState(() => profile?.lastSeenListingsAt ?? 0);

  useEffect(() => {
    if (user) markListingsSeen(user.uid);
    // Once per visit - this is what "since yesterday" compares against
    // next time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const matching = useMemo(() => {
    const prefs = profile?.searchPreferences;
    return (properties ?? []).filter((property) => {
      if (prefs?.minRooms && property.rooms < prefs.minRooms) return false;
      if (prefs?.maxRooms && property.rooms > prefs.maxRooms) return false;
      if (prefs?.maxPrice && property.rent > prefs.maxPrice) return false;
      if (
        prefs?.locations?.length &&
        !prefs.locations.some((loc) => property.city.toLowerCase().includes(loc.toLowerCase()))
      ) {
        return false;
      }
      return true;
    });
  }, [properties, profile?.searchPreferences]);

  const newSinceLastVisit = useMemo(() => {
    return matching.filter((property) => property.createdAt > lastSeenBaseline).length;
  }, [matching, lastSeenBaseline]);

  const newForYou = matching.slice(0, 3);

  const applicationByProperty = useMemo(() => {
    const map = new Map<string, ApplicationWithProperty>();
    applications?.forEach((application) => map.set(application.propertyId, application));
    return map;
  }, [applications]);

  const statusLabels = getTenantStatusLabels(t);
  const openApplications = (applications ?? []).filter((a) => !a.archivedByTenant);
  const upcomingViewings = openApplications
    .filter((a) => a.viewingStartTime && a.viewingStartTime > now)
    .sort((a, b) => (a.viewingStartTime ?? 0) - (b.viewingStartTime ?? 0))
    .slice(0, 2);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (whereValue) params.set("city", whereValue);
    if (type) params.set("type", type);
    if (minRooms) params.set("minRooms", minRooms);
    if (minRent) params.set("minRent", minRent);
    router.push(`/browse?${params.toString()}`);
  }

  async function handleAddListingId(e: React.FormEvent) {
    e.preventDefault();
    setListingIdError(false);
    const found = await getProperty(listingIdInput.trim());
    if (found) router.push(`/apply/${found.id}`);
    else setListingIdError(true);
  }

  function handleToggleSave(propertyId: string) {
    if (!user || !profile) return;
    const isSaved = profile.savedPropertyIds?.includes(propertyId) ?? false;
    toggleSavedProperty(user.uid, propertyId, !isSaved);
  }

  return (
    <main className="mx-auto w-full max-w-[1240px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-[40px] font-extrabold leading-[1.02] text-brand sm:text-[56px] lg:text-[64px]">
          {t(`dashboard.greeting.${getTimeOfDayGreetingKey()}`)}
          {profile ? `, ${profile.firstName}.` : "."}
        </h1>
        {matching.length > 0 && (
          <p className="text-lg text-muted-strong sm:text-xl">
            <span className="rounded-[10px] bg-accent px-2.5 py-0.5 font-extrabold text-accent-ink">
              {t("feed.newFlats", { count: String(newSinceLastVisit) })}
            </span>{" "}
            {t("feed.matchSinceYesterday")}
          </p>
        )}
      </div>

      <form
        onSubmit={handleSearch}
        className="mt-8 flex flex-col gap-3 rounded-[28px] bg-surface p-4 lg:h-20 lg:flex-row lg:items-center lg:gap-0 lg:rounded-full lg:p-0 lg:pr-3"
      >
        <SearchField label={t("dashboard.where")} htmlFor="f-where" className="lg:w-[34%]">
          <input
            id="f-where"
            value={whereValue}
            onChange={(e) => setWhereValue(e.target.value)}
            placeholder={t("dashboard.wherePlaceholder")}
            className="w-full bg-transparent text-[15px] font-medium text-ink placeholder:text-muted focus:outline-none"
          />
        </SearchField>
        <SearchField label={t("dashboard.type")} htmlFor="f-type" className="lg:w-[22%]">
          <select
            id="f-type"
            value={type}
            onChange={(e) => setType(e.target.value as PropertyType | "")}
            className="w-full bg-transparent text-[15px] font-semibold text-ink focus:outline-none"
          >
            {TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.labelKey)}
              </option>
            ))}
          </select>
        </SearchField>
        <SearchField label={t("dashboard.rooms")} htmlFor="f-rooms" className="lg:w-[18%]">
          <select
            id="f-rooms"
            value={minRooms}
            onChange={(e) => setMinRooms(e.target.value)}
            className="w-full bg-transparent text-[15px] font-semibold text-ink focus:outline-none"
          >
            <option value="">{t("feed.anyRooms")}</option>
            {ROOM_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {t("feed.roomsPlus", { count: n })}
              </option>
            ))}
          </select>
        </SearchField>
        <SearchField label={t("dashboard.price")} htmlFor="f-price" className="lg:w-[20%]">
          <select
            id="f-price"
            value={minRent}
            onChange={(e) => setMinRent(e.target.value)}
            className="w-full bg-transparent text-[15px] font-semibold text-ink focus:outline-none"
          >
            <option value="">{t("feed.anyPrice")}</option>
            {PRICE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {t("feed.fromChf", { amount: Number(n).toLocaleString("de-CH") })}
              </option>
            ))}
          </select>
        </SearchField>
        <button
          type="submit"
          className="flex h-14 shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-8 text-base font-extrabold text-white transition hover:bg-brand-hover"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
            <circle cx="8.5" cy="8.5" r="5" />
            <path d="M16 16l-3.8-3.8" />
          </svg>
          {t("dashboard.search")}
        </button>
      </form>

      <div className="mt-8">
        <MockMapBand
          label={t("dashboard.mapLabel", { count: String(newForYou.length) })}
          openLabel={t("feed.openFullMap")}
          pins={newForYou.map((p) => ({ id: p.id, price: p.rent }))}
        />
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-8">
          <SectionHeading title={t("dashboard.newForYou")} aside={t("dashboard.newestFirst")} size="lg" />

          {properties === null && <p className="text-muted">{t("common.loading")}</p>}

          {properties !== null && newForYou.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-[28px] bg-surface py-12 text-center">
              <EmptyStateIllustration className="h-24 w-auto" />
              <p className="text-muted">{t("dashboard.noMatches")}</p>
            </div>
          )}

          <div className="flex flex-col gap-11">
            {newForYou.map((property, index) => (
              <PropertyCardWide
                key={property.id}
                property={property}
                index={index}
                application={applicationByProperty.get(property.id) ?? null}
                isSaved={profile?.savedPropertyIds?.includes(property.id)}
                onToggleSave={() => handleToggleSave(property.id)}
              />
            ))}
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <section className="rounded-[20px] bg-surface p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold text-ink">{t("dashboard.yourApplications")}</h3>
              <Link
                href="/tenant/profile?tab=my-applications"
                className="text-xs font-semibold text-muted hover:text-ink"
              >
                {t("dashboard.seeAll")}
              </Link>
            </div>
            <div className="flex flex-col gap-3">
              {openApplications.slice(0, 3).map((application) => {
                const displayProperty = application.property ?? application.propertySnapshot;
                return (
                  <div key={application.id} className="flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">
                        {displayProperty
                          ? formatPropertyAddress(displayProperty)
                          : t("common.listingUnavailable")}
                      </p>
                      <p className="text-muted">{formatRelativeTime(application.createdAt, now)}</p>
                    </div>
                    <Pill tone="soft" className="shrink-0">
                      {statusLabels[application.status]}
                    </Pill>
                  </div>
                );
              })}
              {openApplications.length === 0 && (
                <p className="text-xs text-muted">{t("dashboard.noApplicationsYet")}</p>
              )}
            </div>
          </section>

          <section className="rounded-[20px] bg-surface p-5">
            <h3 className="mb-3 font-bold text-ink">{t("dashboard.upcomingViewings")}</h3>
            <div className="flex flex-col gap-3">
              {upcomingViewings.map((application) => {
                const displayProperty = application.property ?? application.propertySnapshot;
                const date = new Date(application.viewingStartTime!);
                return (
                  <div key={application.id} className="flex items-center gap-3 text-xs">
                    <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-white font-bold text-brand">
                      <span className="text-[9px] uppercase">
                        {date.toLocaleDateString(undefined, { month: "short" })}
                      </span>
                      <span className="text-sm">{date.getDate()}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">
                        {date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                      </p>
                      <p className="truncate text-muted">
                        {displayProperty
                          ? formatPropertyAddress(displayProperty)
                          : t("common.listingUnavailable")}
                      </p>
                    </div>
                  </div>
                );
              })}
              {upcomingViewings.length === 0 && (
                <p className="text-xs text-muted">{t("dashboard.noUpcomingViewings")}</p>
              )}
            </div>
          </section>

          <section className="rounded-[20px] bg-brand p-5 text-white">
            <h3 className="font-bold">{t("dashboard.foundElsewhereTitle")}</h3>
            <p className="mt-1 text-xs text-white/80">{t("dashboard.foundElsewhereBody")}</p>
            <form onSubmit={handleAddListingId} className="mt-4 flex gap-2">
              <input
                value={listingIdInput}
                onChange={(e) => {
                  setListingIdInput(e.target.value);
                  setListingIdError(false);
                }}
                placeholder={t("dashboard.listingIdPlaceholder")}
                className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-white placeholder:text-white/50 focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="whitespace-nowrap rounded-full bg-accent px-4 py-2 text-xs font-extrabold text-accent-ink transition hover:bg-accent-hover"
              >
                {t("dashboard.addListingId")}
              </button>
            </form>
            {listingIdError && <p className="mt-2 text-xs text-accent">{t("dashboard.listingIdNotFound")}</p>}
          </section>
        </aside>
      </div>
    </main>
  );
}

function SearchField({
  label,
  htmlFor,
  className = "",
  children,
}: {
  label: string;
  htmlFor: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex flex-col gap-0.5 px-5 py-2 lg:border-r lg:border-line-strong lg:py-0 ${className}`}
    >
      <label htmlFor={htmlFor} className="text-[11px] font-extrabold uppercase tracking-[0.07em] text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
