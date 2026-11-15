"use client";

import { useEffect, useState } from "react";
import { Pill } from "@/components/ui/Pill";
import Link from "next/link";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  formatPropertyAddress,
  formatPropertySummary,
  isAcceptingApplications,
  propertyStatusLabelKey,
} from "@/lib/types";
import type { Property } from "@/lib/types";
import { EmptyStateIllustration } from "@/components/illustrations/EmptyStateIllustration";

export default function PropertiesPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [properties, setProperties] = useState<Property[] | null>(null);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "properties"),
      where("ownerId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(q, (snapshot) => {
      setProperties(
        snapshot.docs.map((docSnapshot) => ({
          id: docSnapshot.id,
          ...(docSnapshot.data() as Omit<Property, "id">),
        }))
      );
    });
  }, [user]);

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-10 sm:py-16">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{t("landlordProperties.title")}</h1>
        <Link
          href="/landlord/properties/new"
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition hover:bg-accent-hover"
        >
          {t("landlordProperties.addProperty")}
        </Link>
      </div>

      {properties === null && <p className="text-muted">{t("common.loading")}</p>}

      {properties?.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <EmptyStateIllustration className="h-24 w-auto" />
          <p className="text-muted">
            {t("landlordProperties.empty")}{" "}
            <Link href="/landlord/properties/new" className="text-accent underline underline-offset-2">
              {t("landlordProperties.addFirstOne")}
            </Link>
            .
          </p>
        </div>
      )}

      <ul className="space-y-3">
        {properties?.map((property) => (
          <li key={property.id}>
            <Link
              href={`/landlord/properties/${property.id}`}
              className="block rounded-2xl bg-surface p-4 shadow-warm-sm transition hover:shadow-warm"
            >
              <p className="font-medium">{formatPropertyAddress(property)}</p>
              <p className="text-sm text-muted">{formatPropertySummary(property)}</p>
              <div className="mt-2 flex gap-2">
                <Pill tone={property.isPubliclyListed === true ? "soft" : "neutral"}>
                  {property.isPubliclyListed === true
                    ? t("property.publiclyListed")
                    : t("landlordProperties.inviteOnly")}
                </Pill>
                <Pill tone={isAcceptingApplications(property.status) ? "lime" : "neutral"}>
                  {t(propertyStatusLabelKey(property.status))}
                </Pill>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
