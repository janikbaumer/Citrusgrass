import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Property, PropertyStatus } from "@/lib/types";

type PropertyInput = Pick<
  Property,
  | "street"
  | "zipCode"
  | "city"
  | "sizeSqm"
  | "rooms"
  | "rent"
  | "additionalCosts"
  | "availableFrom"
  | "description"
  | "isPubliclyListed"
  | "title"
  | "type"
  | "features"
  | "details"
  | "floorPlanUrl"
>;

type PropertyEditInput = PropertyInput & Pick<Property, "status">;

export async function createProperty(
  ownerId: string,
  ownerDisplayName: string,
  data: PropertyInput
): Promise<string> {
  const ref = await addDoc(collection(db, "properties"), {
    ownerId,
    ownerDisplayName,
    ...data,
    description: data.description || "",
    title: data.title || "",
    floorPlanUrl: data.floorPlanUrl || "",
    status: "active" satisfies PropertyStatus,
    createdAt: Date.now(),
  });
  return ref.id;
}

// Other active, publicly-listed properties from the same landlord,
// excluding this one - the detail page's "What's available" section. Adds
// an ownerId filter on top of the public browse query's own
// isPubliclyListed/status filters, which is safe under the existing
// Firestore rule (it only checks those two fields, and extra filters on
// top of what a rule checks are always fine - see CLAUDE.md's list-query
// note).
export async function getSiblingProperties(
  ownerId: string,
  excludePropertyId: string
): Promise<Property[]> {
  const q = query(
    collection(db, "properties"),
    where("ownerId", "==", ownerId),
    where("isPubliclyListed", "==", true),
    where("status", "==", "active")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map((docSnapshot) => ({ id: docSnapshot.id, ...(docSnapshot.data() as Omit<Property, "id">) }))
    .filter((property) => property.id !== excludePropertyId);
}

export async function getProperty(propertyId: string): Promise<Property | null> {
  const snapshot = await getDoc(doc(db, "properties", propertyId));
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...(snapshot.data() as Omit<Property, "id">) };
}

export async function updateProperty(
  propertyId: string,
  data: PropertyEditInput
): Promise<void> {
  await updateDoc(doc(db, "properties", propertyId), {
    ...data,
    // "" rather than undefined, so clearing these on edit actually clears
    // them (an undefined key would be skipped by updateDoc).
    description: data.description || "",
    title: data.title || "",
    floorPlanUrl: data.floorPlanUrl || "",
  });
}

// Firestore doesn't cascade-delete subcollections, so viewingSlots has to
// be cleared explicitly here or every deleted property leaves its slots
// behind forever. Applications are deliberately left untouched - see
// PropertySnapshot's doc comment for why an application outlives its
// property.
export async function deleteProperty(propertyId: string): Promise<void> {
  const slotsSnapshot = await getDocs(collection(db, "properties", propertyId, "viewingSlots"));
  const batch = writeBatch(db);
  slotsSnapshot.docs.forEach((slotDoc) => batch.delete(slotDoc.ref));
  batch.delete(doc(db, "properties", propertyId));
  await batch.commit();
}
