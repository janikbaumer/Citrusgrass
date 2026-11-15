import { arrayRemove, arrayUnion, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import type { User } from "firebase/auth";
import { db, storage } from "@/lib/firebase";
import type {
  ApplicationFormData,
  ReferenceEntry,
  RentalHistoryEntry,
  SearchPreferences,
  UserProfile,
  UserRole,
} from "@/lib/types";

export async function userProfileExists(uid: string): Promise<boolean> {
  const snapshot = await getDoc(doc(db, "users", uid));
  return snapshot.exists();
}

export async function createUserProfile(
  user: User,
  role: UserRole,
  firstName?: string,
  lastName?: string
): Promise<void> {
  const [derivedFirst, ...derivedRest] = (user.displayName || "")
    .trim()
    .split(" ")
    .filter(Boolean);

  const profile: UserProfile = {
    firstName: firstName || derivedFirst || "",
    lastName: lastName || derivedRest.join(" "),
    email: user.email || "",
    role,
    createdAt: Date.now(),
  };
  await setDoc(doc(db, "users", user.uid), profile);
}

export async function updateUserProfile(
  uid: string,
  data: Partial<
    Pick<
      UserProfile,
      | "firstName"
      | "lastName"
      | "phone"
      | "salaryRange"
      | "about"
      | "landlordType"
      | "preferredLanguage"
      | "photoURL"
      | "jobTitle"
      | "hasDebtRegisterDocument"
      | "hasIdDocument"
      | "hasSalaryStatement"
      | "hasEmploymentConfirmation"
      | "worksFromHome"
      | "smoker"
      | "rentalHistory"
      | "references"
      | "searchPreferences"
      | "applicationForm"
      | "lastSeenListingsAt"
      | "accountKind"
      | "company"
    >
  >
): Promise<void> {
  await updateDoc(doc(db, "users", uid), data);
}

export async function updateSearchPreferences(uid: string, preferences: SearchPreferences): Promise<void> {
  await updateDoc(doc(db, "users", uid), { searchPreferences: preferences });
}

export async function updateApplicationForm(uid: string, form: ApplicationFormData): Promise<void> {
  await updateDoc(doc(db, "users", uid), { applicationForm: { ...form, updatedAt: Date.now() } });
}

export async function setRentalHistory(uid: string, entries: RentalHistoryEntry[]): Promise<void> {
  await updateDoc(doc(db, "users", uid), { rentalHistory: entries });
}

export async function setReferences(uid: string, entries: ReferenceEntry[]): Promise<void> {
  await updateDoc(doc(db, "users", uid), { references: entries });
}

export async function markListingsSeen(uid: string, at: number = Date.now()): Promise<void> {
  await updateDoc(doc(db, "users", uid), { lastSeenListingsAt: at });
}

export async function toggleSavedProperty(uid: string, propertyId: string, save: boolean): Promise<void> {
  await updateDoc(doc(db, "users", uid), {
    savedPropertyIds: save ? arrayUnion(propertyId) : arrayRemove(propertyId),
  });
}

export async function uploadProfilePicture(uid: string, file: File): Promise<string> {
  const pictureRef = ref(storage, `profile-pictures/${uid}`);
  await uploadBytes(pictureRef, file, { contentType: file.type });
  return getDownloadURL(pictureRef);
}

export async function deleteProfilePicture(uid: string): Promise<void> {
  await deleteObject(ref(storage, `profile-pictures/${uid}`));
}

// The three private tenant-document types a tenant can optionally upload
// (debt-register extract, ID/residence permit copy, salary statement) -
// see storage.rules for the matching per-type paths. No return value,
// unlike uploadProfilePicture - these documents stay private, so their
// download URL must never be stored anywhere a landlord's client could
// read it. Only a boolean flag on TenantSnapshot is ever shared with them.
export type TenantDocumentType =
  | "debt-register-documents"
  | "id-documents"
  | "salary-statements"
  | "employment-confirmations";

export async function uploadTenantDocument(
  uid: string,
  type: TenantDocumentType,
  file: File
): Promise<void> {
  const documentRef = ref(storage, `${type}/${uid}`);
  await uploadBytes(documentRef, file, { contentType: file.type });
}

export async function deleteTenantDocument(uid: string, type: TenantDocumentType): Promise<void> {
  await deleteObject(ref(storage, `${type}/${uid}`));
}
