"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getProperty } from "@/lib/property";
import type { Application, ApplicationWithProperty } from "@/lib/types";

export function useTenantApplications(tenantId: string | undefined) {
  const [applications, setApplications] = useState<ApplicationWithProperty[] | null>(null);

  useEffect(() => {
    if (!tenantId) return;
    const q = query(
      collection(db, "applications"),
      where("tenantId", "==", tenantId),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(q, async (snapshot) => {
      const withProperties = await Promise.all(
        snapshot.docs.map(async (docSnapshot) => {
          const application = {
            id: docSnapshot.id,
            ...(docSnapshot.data() as Omit<Application, "id">),
          };
          const property = await getProperty(application.propertyId);
          return { ...application, property };
        })
      );
      setApplications(withProperties);
    });
  }, [tenantId]);

  return applications;
}
