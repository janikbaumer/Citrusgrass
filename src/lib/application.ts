import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  query,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type {
  Application,
  PipelineStatus,
  Property,
  PropertySnapshot,
  TenantSnapshot,
  UserProfile,
} from "@/lib/types";

export function buildTenantSnapshot(
  profile: Pick<
    UserProfile,
    | "firstName"
    | "lastName"
    | "email"
    | "phone"
    | "salaryRange"
    | "about"
    | "jobTitle"
    | "hasDebtRegisterDocument"
    | "hasIdDocument"
    | "hasSalaryStatement"
    | "hasEmploymentConfirmation"
  >
): TenantSnapshot {
  const snapshot: TenantSnapshot = {
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
  };
  if (profile.phone) snapshot.phone = profile.phone;
  if (profile.salaryRange) snapshot.salaryRange = profile.salaryRange;
  if (profile.about) snapshot.about = profile.about;
  if (profile.jobTitle) snapshot.jobTitle = profile.jobTitle;
  if (profile.hasDebtRegisterDocument) snapshot.hasDebtRegisterDocument = true;
  if (profile.hasIdDocument) snapshot.hasIdDocument = true;
  if (profile.hasSalaryStatement) snapshot.hasSalaryStatement = true;
  if (profile.hasEmploymentConfirmation) snapshot.hasEmploymentConfirmation = true;
  return snapshot;
}

// Used when booking a viewing (the applications doc is created before the
// tenant has "applied") - only the fields backend/app.py's cancellation-
// notify endpoint reads (tenant.email, tenant.firstName), so a landlord
// doesn't see the full profile until the tenant actually applies via
// submitApplication below.
export function buildMinimalTenantSnapshot(
  profile: Pick<UserProfile, "firstName" | "lastName" | "email">
): TenantSnapshot {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
  };
}

export function buildPropertySnapshot(property: Property): PropertySnapshot {
  return {
    street: property.street,
    zipCode: property.zipCode,
    city: property.city,
    sizeSqm: property.sizeSqm,
    rooms: property.rooms,
    rent: property.rent,
    additionalCosts: property.additionalCosts,
    availableFrom: property.availableFrom,
    title: property.title,
    type: property.type,
  };
}

export async function findExistingApplication(
  propertyId: string,
  tenantId: string
): Promise<Application | null> {
  const q = query(
    collection(db, "applications"),
    where("propertyId", "==", propertyId),
    where("tenantId", "==", tenantId),
    limit(1)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const found = snapshot.docs[0];
  return { id: found.id, ...(found.data() as Omit<Application, "id">) };
}

// Re-syncs a tenant's snapshot on every application they've submitted,
// called whenever they save their own profile (see src/app/tenant/profile/page.tsx).
// Not a live join - the applications security rule only lets a tenant
// update this one field on their own applications - but keeps the
// landlord-visible data as fresh as the tenant's last profile save
// instead of permanently frozen at apply-time.
//
// Takes the raw profile fields (not a pre-built snapshot) because a
// still-"viewing_requested" application must only ever be re-synced with
// the minimal snapshot - the tenant hasn't applied yet, so their full
// profile (phone, salary, documents) shouldn't leak onto it just because
// they edited their profile in the meantime. Applications past that stage
// get the full snapshot, same as before.
export async function resyncTenantSnapshot(
  tenantId: string,
  profile: Parameters<typeof buildTenantSnapshot>[0]
): Promise<void> {
  const q = query(collection(db, "applications"), where("tenantId", "==", tenantId));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return;
  const fullSnapshot = buildTenantSnapshot(profile);
  const minimalSnapshot = buildMinimalTenantSnapshot(profile);
  const batch = writeBatch(db);
  snapshot.docs.forEach((docSnapshot) => {
    const status = docSnapshot.data().status as PipelineStatus;
    batch.update(docSnapshot.ref, {
      tenant: status === "viewing_requested" ? minimalSnapshot : fullSnapshot,
    });
  });
  await batch.commit();
}

export async function createApplication(
  propertyId: string,
  ownerId: string,
  tenantId: string,
  tenant: TenantSnapshot,
  propertySnapshot: PropertySnapshot,
  // Set only when this application starts from booking a viewing slot
  // (src/lib/viewingSlot.ts) rather than applying directly - status starts
  // at "viewing_requested" instead of "application_received" in that case.
  viewing?: { slotId: string; startTime: number; endTime: number }
): Promise<Application> {
  const now = Date.now();
  const data: Omit<Application, "id"> = {
    propertyId,
    ownerId,
    tenantId,
    tenant,
    propertySnapshot,
    status: viewing ? "viewing_requested" : "application_received",
    createdAt: now,
    updatedAt: now,
    ...(viewing && {
      viewingSlotId: viewing.slotId,
      viewingStartTime: viewing.startTime,
      viewingEndTime: viewing.endTime,
    }),
  };
  const ref = await addDoc(collection(db, "applications"), data);
  return { id: ref.id, ...data };
}

// Transitions an existing viewing_requested application into a full
// application: rewrites `tenant` to the full profile snapshot and flips
// status to "application_received". This is the only place a status
// change happens without going through updateApplicationStatus below -
// kept separate because it's tenant-initiated (not landlord-initiated)
// and bundles a `tenant` field rewrite the landlord-facing status changes
// never do. See firestore.rules for the matching update-rule branch,
// which only permits this exact viewing_requested -> application_received
// transition for the tenant who owns the application.
export async function submitApplication(
  applicationId: string,
  tenant: TenantSnapshot
): Promise<void> {
  await updateDoc(doc(db, "applications", applicationId), {
    tenant,
    status: "application_received" satisfies PipelineStatus,
    updatedAt: Date.now(),
  });
}

// Sets the "Opened" step's flag exactly once - subsequent opens are no-ops,
// so openedAt always reflects the *first* time a landlord looked at this
// application, not the most recent.
export async function markApplicationOpened(applicationId: string, alreadyOpened: boolean): Promise<void> {
  if (alreadyOpened) return;
  await updateDoc(doc(db, "applications", applicationId), {
    openedByLandlord: true,
    openedAt: Date.now(),
  });
}

export async function confirmViewingByTenant(applicationId: string): Promise<void> {
  await updateDoc(doc(db, "applications", applicationId), { viewingConfirmedByTenant: true });
}

export async function setApplicationArchived(applicationId: string, archived: boolean): Promise<void> {
  await updateDoc(doc(db, "applications", applicationId), { archivedByTenant: archived });
}

export async function updateApplicationStatus(
  applicationId: string,
  propertyId: string,
  ownerId: string,
  status: PipelineStatus
): Promise<void> {
  await updateDoc(doc(db, "applications", applicationId), {
    status,
    updatedAt: Date.now(),
  });

  if (status !== "accepted") return;

  // Filters on both fields because the security rule checks ownerId, and
  // Firestore can only allow a list query if it can prove safety directly
  // from the query's where clauses matching the rule (see CLAUDE.md).
  const q = query(
    collection(db, "applications"),
    where("propertyId", "==", propertyId),
    where("ownerId", "==", ownerId)
  );
  const snapshot = await getDocs(q);
  const batch = writeBatch(db);
  let hasDeclines = false;
  snapshot.docs.forEach((docSnapshot) => {
    if (docSnapshot.id === applicationId) return;
    const current = docSnapshot.data().status as PipelineStatus;
    if (current === "accepted" || current === "declined") return;
    hasDeclines = true;
    batch.update(docSnapshot.ref, { status: "declined", updatedAt: Date.now() });
  });
  if (hasDeclines) {
    await batch.commit();
  }
}
