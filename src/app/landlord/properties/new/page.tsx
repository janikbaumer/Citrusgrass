"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { createProperty } from "@/lib/property";
import { updateUserProfile } from "@/lib/user";
import { displayName } from "@/lib/types";
import { ListingForm, type ListingFormValues } from "@/components/ListingForm";

export default function NewPropertyPage() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { t } = useLanguage();

  async function handleSubmit(values: ListingFormValues, postAs: "private" | "company") {
    if (!user || !profile) return;
    const ownerName =
      postAs === "company" && profile.company?.legalName
        ? profile.company.legalName
        : displayName(profile);
    // The account's kind follows whichever identity they chose to post
    // under - it is the only place the app asks.
    if (profile.accountKind !== postAs) {
      await updateUserProfile(user.uid, { accountKind: postAs });
    }
    const propertyId = await createProperty(user.uid, ownerName, values);
    router.push(`/landlord/properties/${propertyId}`);
  }

  return (
    <main className="mx-auto w-full max-w-[900px] px-5 py-9 sm:px-8">
      <h1 className="mb-7 font-display text-[34px] font-extrabold text-ink sm:text-[44px]">
        {t("landlordPropertiesNew.title")}
      </h1>
      <ListingForm submitLabel={t("landlordPropertiesNew.submit")} onSubmit={handleSubmit} />
    </main>
  );
}
