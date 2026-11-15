"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Application, Property } from "@/lib/types";

export interface OwnedProperty extends Property {
  applications: Application[];
}

// Every property this account has published, each joined with its own
// applications - the data behind both the "My listings" profile tab and
// the listing-side dashboard. Filters on ownerId, which is exactly what
// the Firestore rule on `properties` checks for a list, and on ownerId
// again for `applications` (same list-query rule, see CLAUDE.md).
export function useOwnedProperties(ownerId: string | undefined) {
  const [properties, setProperties] = useState<OwnedProperty[] | null>(null);

  useEffect(() => {
    if (!ownerId) return;
    const q = query(
      collection(db, "properties"),
      where("ownerId", "==", ownerId),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(q, async (snapshot) => {
      const withApplications = await Promise.all(
        snapshot.docs.map(async (docSnapshot) => {
          const property = {
            id: docSnapshot.id,
            ...(docSnapshot.data() as Omit<Property, "id">),
          };
          const applicationsSnapshot = await getDocs(
            query(
              collection(db, "applications"),
              where("propertyId", "==", property.id),
              where("ownerId", "==", ownerId)
            )
          );
          return {
            ...property,
            applications: applicationsSnapshot.docs.map((applicationDoc) => ({
              id: applicationDoc.id,
              ...(applicationDoc.data() as Omit<Application, "id">),
            })),
          };
        })
      );
      setProperties(withApplications);
    });
  }, [ownerId]);

  return properties;
}
