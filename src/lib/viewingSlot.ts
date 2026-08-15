import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { ViewingSlot } from "@/lib/types";

function slotsCollection(propertyId: string) {
  return collection(db, "properties", propertyId, "viewingSlots");
}

export async function createViewingSlot(
  propertyId: string,
  data: Pick<ViewingSlot, "startTime" | "endTime" | "capacity">
): Promise<string> {
  const ref = await addDoc(slotsCollection(propertyId), {
    propertyId,
    ...data,
    bookedCount: 0,
  });
  return ref.id;
}

export async function deleteViewingSlot(propertyId: string, slotId: string): Promise<void> {
  await deleteDoc(doc(db, "properties", propertyId, "viewingSlots", slotId));
}

export async function getUpcomingViewingSlots(propertyId: string): Promise<ViewingSlot[]> {
  // Filters on endTime, not startTime - a slot that's already started but
  // hasn't ended yet (or one whose capacity is still open) shouldn't
  // disappear just because its start time ticked past. Firestore requires
  // the first orderBy to match the field used in a range filter.
  const q = query(
    slotsCollection(propertyId),
    where("endTime", ">", Date.now()),
    orderBy("endTime", "asc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnapshot) => ({
    id: docSnapshot.id,
    ...(docSnapshot.data() as Omit<ViewingSlot, "id">),
  }));
}

// The security rule enforces the capacity cap - see firestore.rules. This
// only performs the raw increment; the caller is responsible for creating
// the Application that represents the actual booking.
export async function bookViewingSlot(propertyId: string, slotId: string): Promise<void> {
  await updateDoc(doc(db, "properties", propertyId, "viewingSlots", slotId), {
    bookedCount: increment(1),
  });
}
