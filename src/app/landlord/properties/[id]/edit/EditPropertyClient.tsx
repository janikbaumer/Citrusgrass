"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { getProperty, updateProperty } from "@/lib/property";
import type { Property } from "@/lib/types";
import { ListingForm, type ListingFormValues } from "@/components/ListingForm";

export default function EditPropertyClient() {
  const params = useParams<{ id: string }>();
  const propertyId = params.id;
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [property, setProperty] = useState<Property | null | undefined>(undefined);

  useEffect(() => {
    getProperty(propertyId).then(setProperty);
  }, [propertyId]);

  async function handleSubmit(values: ListingFormValues) {
    await updateProperty(propertyId, { ...values, status: values.status ?? "active" });
    router.push(`/landlord/properties/${propertyId}`);
  }

  if (property === undefined) {
    return <p className="px-6 py-10 text-center text-muted sm:py-16">{t("common.loading")}</p>;
  }
  if (property === null) {
    return <p className="px-6 py-10 text-center text-muted sm:py-16">{t("common.propertyNotFound")}</p>;
  }
  if (user && property.ownerId !== user.uid) {
    return <p className="px-6 py-10 text-center text-muted sm:py-16">{t("common.notYourProperty")}</p>;
  }

  return (
    <main className="mx-auto w-full max-w-[900px] px-5 py-9 sm:px-8">
      <h1 className="mb-7 font-display text-[34px] font-extrabold text-ink sm:text-[44px]">
        {t("landlordPropertyEdit.title")}
      </h1>
      <ListingForm
        initial={property}
        submitLabel={t("landlordPropertyEdit.submit")}
        onSubmit={handleSubmit}
        showStatus
      />
    </main>
  );
}
