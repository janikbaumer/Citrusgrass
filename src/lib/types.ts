import type { TranslationKey } from "./i18n/en";

export type UserRole = "landlord" | "tenant";

export type LandlordType = "private" | "company";

export type Language = "en" | "de";

export interface RentalHistoryEntry {
  address: string;
  period: string;
  landlordName?: string;
  rent?: number;
  note?: string;
}

export interface ReferenceEntry {
  name: string;
  roleOrRelation: string;
  period?: string;
  contact?: string;
  note?: string;
  addedAt: number;
}

export interface SearchPreferences {
  minRooms?: number;
  maxRooms?: number;
  maxPrice?: number;
  locations?: string[];
  moveInFrom?: string;
  term?: "long-term" | "short-term";
  extras?: string[];
}

// The reusable, structured application form filled in once and sent with
// every application - distinct from the free-text `about` field. All
// sub-sections are optional so the form can be saved incrementally; see
// isApplicationFormComplete() for what counts as "done".
export interface ApplicationFormData {
  // firstName/lastName/phone/email live on UserProfile directly (shared
  // with the rest of the app) - this only holds the legal-form specifics
  // that have no other home.
  personal?: {
    dateOfBirth?: string;
    civilStatus?: string;
    gender?: string;
    nationality?: string;
    officePhone?: string;
    underGuardianship?: boolean;
  };
  currentAddress?: {
    street?: string;
    postcode?: string;
    city?: string;
    landlordName?: string;
    landlordContactPerson?: string;
    landlordContactPhone?: string;
    landlordContactEmail?: string;
    livingSince?: string;
    lessThan12Months?: boolean;
  };
  employment?: {
    status?: string;
    profession?: string;
    employedSince?: string;
    employer?: string;
    placeOfWork?: string;
    contactPerson?: string;
    contactPhone?: string;
    contactEmail?: string;
    permanent?: boolean;
  };
  checks?: {
    debtCollectionProceedings?: boolean;
  };
  household?: {
    adults?: number;
    children?: number;
    desiredMoveInDate?: string;
    pets?: boolean;
    subtenants?: boolean;
    instrument?: boolean;
    familyApartment?: boolean;
    parkingInterested?: boolean;
    evChargingInterested?: boolean;
    vehiclePlate?: string;
    depositType?: string;
    tenancyTerminated?: boolean;
  };
  reasonForMoving?: string;
  remarks?: string;
  // The shared-flat variant reuses personal/currentAddress/employment above
  // ("same as your apartment form") and only adds these fields of its own.
  sharedFlat?: {
    desiredMoveIn?: string;
    lengthOfStay?: string;
    until?: string;
    includeEmployerAndSalary?: boolean;
  };
  updatedAt?: number;
}

// A pragmatic "is this fillable-in-one-sitting form done" check - not a
// field-by-field required-field validator (the form has ~30 optional leaf
// fields), just enough to drive the "All required fields complete" badge:
// the identity fields that live on the profile itself, plus one touched
// field per application-form section.
export function isApplicationFormComplete(
  profile: Pick<UserProfile, "firstName" | "lastName" | "phone">,
  form: ApplicationFormData | undefined
): boolean {
  if (!form) return false;
  return Boolean(
    profile.firstName &&
      profile.lastName &&
      profile.phone &&
      form.personal?.dateOfBirth &&
      form.currentAddress?.street &&
      form.employment?.status &&
      form.household?.desiredMoveInDate
  );
}

export interface CompanyTeamMember {
  name: string;
  role: string;
}

// The company-account fields behind the "Company profile" screen. Only
// set when accountKind is "company".
export interface CompanyProfile {
  legalName?: string;
  tagline?: string;
  about?: string;
  address?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  officeHours?: string;
  team?: CompanyTeamMember[];
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  // Kept for existing documents and for the landlord-flavoured copy, but
  // no longer gates any route: the redesign merged the account types, so
  // anyone can both apply to listings and publish their own (see
  // useRequireAccount and the "Posting as" selector on the create-listing
  // page).
  role: UserRole;
  // Which identity a listing is published under, and which profile
  // screen the account sees. Undefined is treated as "private".
  accountKind?: "private" | "company";
  company?: CompanyProfile;
  createdAt: number;
  phone?: string;
  salaryRange?: string;
  about?: string;
  landlordType?: LandlordType;
  preferredLanguage?: Language;
  photoURL?: string;
  jobTitle?: string;
  hasDebtRegisterDocument?: boolean;
  hasIdDocument?: boolean;
  hasSalaryStatement?: boolean;
  hasEmploymentConfirmation?: boolean;
  // Overview-card facts that aren't part of the structured application
  // form (see ApplicationFormData) - simple enough to live directly on the
  // profile instead.
  worksFromHome?: "never" | "sometimes" | "always";
  smoker?: boolean;
  rentalHistory?: RentalHistoryEntry[];
  references?: ReferenceEntry[];
  searchPreferences?: SearchPreferences;
  applicationForm?: ApplicationFormData;
  savedPropertyIds?: string[];
  // Powers the dashboard's "N flats match your search since yesterday" -
  // updated each time the dashboard loads, so the count is always relative
  // to the tenant's last visit without needing any analytics/event
  // infrastructure.
  lastSeenListingsAt?: number;
}

export function isUserRole(value: string | null): value is UserRole {
  return value === "landlord" || value === "tenant";
}

export function displayName(profile: Pick<UserProfile, "firstName" | "lastName" | "email">): string {
  const fullName = `${profile.firstName || ""} ${profile.lastName || ""}`.trim();
  return fullName || profile.email;
}

// Includes the mandatory signup fields alongside the optional ones -
// deliberate, not an oversight: it gives every profile a "free" baseline
// right after signup instead of starting at 0%. To add a newly-introduced
// optional field to the completion calculation, add it to the matching
// list below - nothing else needs to change.
const TENANT_COMPLETION_FIELDS: (keyof UserProfile)[] = [
  "firstName",
  "lastName",
  "email",
  "photoURL",
  "jobTitle",
  "phone",
  "salaryRange",
  "about",
  "hasDebtRegisterDocument",
  "hasIdDocument",
  "hasSalaryStatement",
  "hasEmploymentConfirmation",
  "applicationForm",
];

const LANDLORD_COMPLETION_FIELDS: (keyof UserProfile)[] = [
  "firstName",
  "lastName",
  "email",
  "photoURL",
  "phone",
  "landlordType",
];

export function getProfileCompletion(profile: UserProfile): number {
  const fields = profile.role === "tenant" ? TENANT_COMPLETION_FIELDS : LANDLORD_COMPLETION_FIELDS;
  const filled = fields.filter((field) => !!profile[field]).length;
  return Math.round((filled / fields.length) * 100);
}

// "draft" and "reserved" come from the design's listing pills
// (artboards 07/10/12). Only "active" shows in public search.
export type PropertyStatus = "draft" | "active" | "reserved" | "rented";

export type PropertyType = "apartment" | "house" | "room" | "parking" | "storage";

export interface PropertyDetails {
  floor?: string;
  heating?: string;
  orientation?: string;
  parking?: string;
  builtYear?: string;
  lastRenovation?: string;
  furnishing?: "unfurnished" | "furnished" | "partly";
  usableAreaSqm?: number;
  term?: "open-ended" | "fixed";
  noticePeriod?: string;
  deposit?: number;
  parkingPrice?: number;
}

export interface Property {
  id: string;
  ownerId: string;
  street: string;
  zipCode: string;
  city: string;
  sizeSqm: number;
  rooms: number;
  rent: number;
  additionalCosts: number;
  availableFrom: string;
  description?: string;
  createdAt: number;
  // Both optional: properties created before these fields existed won't
  // have them set, and simply won't match the public /browse query's
  // where clauses until their owner next saves the edit form (which
  // always writes an explicit value going forward - see property.ts).
  isPubliclyListed?: boolean;
  status?: PropertyStatus;
  // Marketing headline shown on cards/detail page - see propertyTitle()
  // below for the fallback when a landlord hasn't set one.
  title?: string;
  // Missing/undefined is treated as "apartment" everywhere (see
  // propertyType() below) - lets pre-existing docs keep working without a
  // migration.
  type?: PropertyType;
  features?: string[];
  details?: PropertyDetails;
  // Landlord pastes an external link (e.g. Google Drive/Dropbox) - no
  // in-app upload/Storage support for this yet.
  floorPlanUrl?: string;
  // Denormalized at creation time, same reasoning as PropertySnapshot /
  // TenantSnapshot below: a tenant browsing listings has no Firestore read
  // access to another user's profile doc, so the landlord's display name
  // has to be copied onto the property itself to be shown on cards/detail.
  ownerDisplayName?: string;
}

// Only an "active" listing takes applications - a draft isn't published
// yet, and reserved/rented ones are spoken for.
export function isAcceptingApplications(status: PropertyStatus | undefined): boolean {
  return (status ?? "active") === "active";
}

export function propertyStatusLabelKey(status: PropertyStatus | undefined): TranslationKey {
  switch (status ?? "active") {
    case "draft":
      return "property.status_draft";
    case "reserved":
      return "property.status_reserved";
    case "rented":
      return "property.status_rented";
    default:
      return "property.status_active";
  }
}

export function propertyType(property: Pick<Property, "type">): PropertyType {
  return property.type ?? "apartment";
}

export function propertyTitle(property: Pick<Property, "title" | "rooms" | "type">): string {
  if (property.title) return property.title;
  return propertyType(property) === "room" ? "Room in shared flat" : `${property.rooms}-room apartment`;
}

export function formatPropertyAddress(
  property: Pick<Property, "street" | "zipCode" | "city">
): string {
  return `${property.street}, ${property.zipCode} ${property.city}`;
}

export function formatPropertySummary(
  property: Pick<Property, "rooms" | "sizeSqm" | "rent" | "additionalCosts" | "availableFrom">
): string {
  return `${property.rooms} rooms · ${property.sizeSqm} m² · CHF ${property.rent} + ${property.additionalCosts} NK/month · available ${property.availableFrom}`;
}

// A snapshot of the property's address/details at the time a tenant applied,
// mirroring TenantSnapshot below - so an application still shows which
// listing it was for even after the landlord deletes the property (only
// the properties/{id} doc is deleted, not the application - see
// src/lib/property.ts's deleteProperty). Optional because applications
// created before this field existed won't have it.
export type PropertySnapshot = Pick<
  Property,
  | "street"
  | "zipCode"
  | "city"
  | "sizeSqm"
  | "rooms"
  | "rent"
  | "additionalCosts"
  | "availableFrom"
  | "title"
  | "type"
>;

export interface TenantSnapshot {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  salaryRange?: string;
  about?: string;
  jobTitle?: string;
  hasDebtRegisterDocument?: boolean;
  hasIdDocument?: boolean;
  hasSalaryStatement?: boolean;
  hasEmploymentConfirmation?: boolean;
}

export type PipelineStatus =
  | "viewing_requested"
  | "application_received"
  | "under_review"
  // Added with the applicants screen (design artboard 11), which filters
  // on them: a landlord marks promising applicants "shortlisted" before
  // "invited" to a viewing.
  | "shortlisted"
  | "invited"
  | "accepted"
  | "declined";

export interface Application {
  id: string;
  propertyId: string;
  ownerId: string;
  tenantId: string;
  tenant: TenantSnapshot;
  propertySnapshot?: PropertySnapshot;
  status: PipelineStatus;
  createdAt: number;
  updatedAt: number;
  // Set only when this application was created by booking a viewing slot
  // (see src/lib/viewingSlot.ts) rather than applying directly. The times
  // are snapshotted at booking time, same reasoning as propertySnapshot -
  // a slot's own time shouldn't retroactively change what an
  // already-booked application shows.
  viewingSlotId?: string;
  viewingStartTime?: number;
  viewingEndTime?: number;
  // Set by the backend/ notify-viewing-cancelled service (via Admin SDK,
  // bypassing security rules) when the landlord cancels the booked slot -
  // the time fields above are left untouched so the original booked time
  // is still shown alongside the cancelled state.
  viewingCancelled?: boolean;
  // Simplified stand-ins for a full application-event timeline: set once
  // (not a log) the first time a landlord opens this application, when the
  // tenant confirms a booked viewing, or when the tenant archives a
  // decided application - see MyApplicationsTab for how these three flags
  // (plus viewingStartTime and status) derive the Sent/Opened/Viewing/
  // Decision display.
  openedByLandlord?: boolean;
  openedAt?: number;
  viewingConfirmedByTenant?: boolean;
  archivedByTenant?: boolean;
}

// A landlord-published viewing time for a property. Modeled as a
// subcollection (properties/{propertyId}/viewingSlots/{id}), not an array
// field on Property, so bookedCount can be incremented atomically and
// safely under concurrent tenant bookings (see firestore.rules) without a
// read-modify-write race on a shared array.
export interface ViewingSlot {
  id: string;
  propertyId: string;
  startTime: number;
  endTime: number;
  capacity: number;
  bookedCount: number;
}

export function formatViewingSlotTime(
  slot: Pick<ViewingSlot, "startTime" | "endTime">,
  language: Language
): string {
  const locale = language === "de" ? "de-CH" : "en-CH";
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const timeFormatter = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  const start = new Date(slot.startTime);
  const end = new Date(slot.endTime);
  return `${dateFormatter.format(start)}, ${timeFormatter.format(start)}–${timeFormatter.format(end)}`;
}

export interface ApplicationWithProperty extends Application {
  property: Property | null;
}

type Translate = (key: TranslationKey) => string;

// Labels as seen by the landlord managing the pipeline.
export function getPipelineStatusLabels(t: Translate): Record<PipelineStatus, string> {
  return {
    viewing_requested: t("pipeline.viewingRequested"),
    application_received: t("pipeline.applicationReceived"),
    under_review: t("pipeline.underReview"),
    shortlisted: t("pipeline.shortlisted"),
    invited: t("pipeline.invited"),
    accepted: t("pipeline.accepted"),
    declined: t("pipeline.declined"),
  };
}

// Same statuses as seen by the tenant who submitted the application -
// "received" reads backwards from their side of it.
export function getTenantStatusLabels(t: Translate): Record<PipelineStatus, string> {
  return {
    ...getPipelineStatusLabels(t),
    application_received: t("pipeline.applicationSent"),
  };
}

const PIPELINE_COLUMN_GROUPS: PipelineStatus[][] = [
  ["viewing_requested"],
  ["application_received"],
  ["under_review", "shortlisted"],
  ["invited"],
  ["accepted", "declined"],
];

// Column titles are derived from the same label map used for each card's
// status badge, so a landlord board and a tenant board can never show
// mismatched wording for the same status again (e.g. a column titled
// "Application received" next to a card badge reading "Application sent").
export function getPipelineColumns(
  labels: Record<PipelineStatus, string>
): { title: string; statuses: PipelineStatus[] }[] {
  return PIPELINE_COLUMN_GROUPS.map((statuses) => ({
    statuses,
    title: statuses.map((status) => labels[status]).join(" / "),
  }));
}
