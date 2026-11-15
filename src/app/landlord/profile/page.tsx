"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { updateUserProfile } from "@/lib/user";
import { useOwnedProperties } from "@/hooks/useOwnedProperties";
import {
  displayName,
  formatPropertyAddress,
  isAcceptingApplications,
  propertyStatusLabelKey,
  propertyTitle,
} from "@/lib/types";
import type { CompanyProfile, CompanyTeamMember } from "@/lib/types";
import { formatCHF } from "@/lib/format";
import { Pill } from "@/components/ui/Pill";
import { PillButton, PillLink } from "@/components/ui/PillButton";

const inputClass =
  "w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none";

// Design artboard 12. The same page serves a private account - it just
// shows the person's own details instead of the company block, since
// accounts are merged and anyone can publish a listing.
export default function LandlordProfilePage() {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const properties = useOwnedProperties(user?.uid);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<CompanyProfile>(profile?.company ?? {});
  const [isCompany, setIsCompany] = useState(profile?.accountKind === "company");

  if (!user || !profile) return null;

  const company = profile.company ?? {};
  const name = isCompany && company.legalName ? company.legalName : displayName(profile);
  const initials = name.slice(0, 2).toUpperCase();
  const published = (properties ?? []).filter((p) => isAcceptingApplications(p.status));

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await updateUserProfile(user!.uid, {
        accountKind: isCompany ? "company" : "private",
        company: draft,
      });
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.somethingWrong"));
    } finally {
      setSaving(false);
    }
  }

  function patch(value: Partial<CompanyProfile>) {
    setDraft((prev) => ({ ...prev, ...value }));
  }

  return (
    <main className="mx-auto w-full max-w-[1240px] px-5 py-9 sm:px-8 lg:px-12">
      <div className="overflow-hidden rounded-[28px]">
        <div className="relative h-[140px] overflow-hidden bg-brand sm:h-[180px]">
          <span className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-accent" aria-hidden="true" />
          <span
            className="absolute -bottom-32 right-48 h-56 w-56 rounded-full"
            style={{ background: "#3C6247" }}
            aria-hidden="true"
          />
        </div>

        <div className="-mt-[58px] flex flex-wrap items-end justify-between gap-4 sm:-mt-[74px]">
          <span className="flex h-28 w-28 items-center justify-center rounded-[22px] border-[6px] border-white bg-surface font-display text-3xl font-extrabold text-brand sm:h-[140px] sm:w-[140px] sm:text-[44px]">
            {initials}
          </span>
          <div className="flex flex-wrap gap-2.5">
            <PillButton tone="white" size="sm" onClick={() => setEditing((v) => !v)}>
              {t("companyProfile.editProfile")}
            </PillButton>
            <PillLink href="/landlord/properties/new" tone="brand" size="sm">
              {t("nav.newListing")}
            </PillLink>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <h1 className="font-display text-[32px] font-extrabold text-ink sm:text-[44px]">{name}</h1>
        {company.tagline && <p className="text-base text-body">{company.tagline}</p>}
        {company.address && <p className="text-[13px] text-muted">{company.address}</p>}
        <div className="flex flex-wrap gap-2">
          <Pill tone="soft">
            {isCompany ? t("companyProfile.companyAccount") : t("companyProfile.privateAccount")}
          </Pill>
          <Pill tone="neutral">
            {t("companyProfile.publishedCount", { count: String(published.length) })}
          </Pill>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="mt-6 flex flex-col gap-3 rounded-[28px] bg-surface p-6">
          <div className="flex w-fit gap-1 rounded-full bg-white p-1">
            {([false, true] as const).map((value) => (
              <button
                key={String(value)}
                type="button"
                onClick={() => setIsCompany(value)}
                className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                  isCompany === value ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"
                }`}
              >
                {value ? t("companyProfile.companyAccount") : t("companyProfile.privateAccount")}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input label={t("companyProfile.legalName")} value={draft.legalName} onChange={(v) => patch({ legalName: v })} />
            <Input label={t("companyProfile.tagline")} value={draft.tagline} onChange={(v) => patch({ tagline: v })} />
            <Input label={t("companyProfile.address")} value={draft.address} onChange={(v) => patch({ address: v })} />
            <Input label={t("companyProfile.contactPerson")} value={draft.contactPerson} onChange={(v) => patch({ contactPerson: v })} />
            <Input label={t("field.phone")} value={draft.phone} onChange={(v) => patch({ phone: v })} />
            <Input label={t("field.email")} value={draft.email} onChange={(v) => patch({ email: v })} />
            <Input label={t("companyProfile.officeHours")} value={draft.officeHours} onChange={(v) => patch({ officeHours: v })} />
          </div>

          <label className="text-[13px] font-semibold text-body">
            {t("companyProfile.aboutUs")}
            <textarea
              rows={4}
              value={draft.about ?? ""}
              onChange={(e) => patch({ about: e.target.value })}
              className={`${inputClass} mt-1.5`}
            />
          </label>

          <TeamEditor team={draft.team ?? []} onChange={(team) => patch({ team })} />

          {error && <p className="text-sm text-danger">{error}</p>}
          <PillButton type="submit" disabled={saving} className="self-start">
            {saving ? t("common.saving") : t("common.save")}
          </PillButton>
        </form>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="flex flex-col gap-6">
          {company.about && (
            <section className="rounded-[28px] bg-surface p-6">
              <h2 className="mb-3 font-display text-2xl font-extrabold text-brand">{t("companyProfile.aboutUs")}</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-body">{company.about}</p>
            </section>
          )}

          <section className="rounded-[28px] bg-surface p-6">
            <h2 className="mb-4 font-display text-2xl font-extrabold text-brand">
              {t("companyProfile.details")}
            </h2>
            <dl className="grid gap-2">
              <Detail label={t("companyProfile.legalName")} value={company.legalName} />
              <Detail
                label={t("companyProfile.accountType")}
                value={isCompany ? t("companyProfile.companyAccount") : t("companyProfile.privateAccount")}
              />
              <Detail label={t("companyProfile.address")} value={company.address} />
              <Detail label={t("companyProfile.contactPerson")} value={company.contactPerson} />
              <Detail label={t("field.phone")} value={company.phone ?? profile.phone} />
              <Detail label={t("field.email")} value={company.email ?? profile.email} />
              <Detail label={t("companyProfile.officeHours")} value={company.officeHours} />
              <Detail
                label={t("companyProfile.memberSince")}
                value={new Date(profile.createdAt).toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              />
            </dl>
          </section>

          <section className="rounded-[28px] bg-surface p-6">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold text-brand">
                {t("companyProfile.ourListings")}
              </h2>
              <Link href="/landlord/dashboard" className="text-sm font-bold text-muted hover:text-ink">
                {t("companyProfile.manageInDashboard")}
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(properties ?? []).map((property) => (
                <Link
                  key={property.id}
                  href={`/landlord/properties/${property.id}`}
                  className="rounded-[20px] bg-white p-4 transition hover:shadow-warm-sm"
                >
                  <p className="font-bold text-ink">{propertyTitle(property)}</p>
                  <p className="text-[13px] text-muted">
                    {formatPropertyAddress(property)} · {formatCHF(property.rent)}/
                    {t("myListings.perMonthShort")}
                  </p>
                  <span className="mt-2 inline-block">
                    <Pill tone={isAcceptingApplications(property.status) ? "soft" : "neutral"}>
                      {t(propertyStatusLabelKey(property.status))}
                    </Pill>
                  </span>
                </Link>
              ))}
              {properties !== null && properties.length === 0 && (
                <p className="text-sm text-muted sm:col-span-2">{t("myListings.empty")}</p>
              )}
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-4">
          <section className="rounded-[20px] bg-surface p-5">
            <h2 className="mb-3 font-bold text-ink">{t("companyProfile.contact")}</h2>
            <div className="flex flex-col gap-1.5 text-sm">
              {(company.phone ?? profile.phone) && (
                <span className="text-body">{company.phone ?? profile.phone}</span>
              )}
              <a href={`mailto:${company.email ?? profile.email}`} className="text-brand hover:underline">
                {company.email ?? profile.email}
              </a>
            </div>
          </section>

          {company.team && company.team.length > 0 && (
            <section className="rounded-[20px] bg-surface p-5">
              <h2 className="mb-3 font-bold text-ink">{t("companyProfile.team")}</h2>
              <div className="flex flex-col gap-3">
                {company.team.map((member, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-xs font-extrabold text-brand">
                      {member.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">{member.name}</p>
                      <p className="text-xs text-muted">{member.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}

function Input({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="text-[13px] font-semibold text-body">
      {label}
      <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={`${inputClass} mt-1.5`} />
    </label>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line py-2 text-sm last:border-0">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold text-ink">{value}</dd>
    </div>
  );
}

function TeamEditor({
  team,
  onChange,
}: {
  team: CompanyTeamMember[];
  onChange: (team: CompanyTeamMember[]) => void;
}) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold text-body">{t("companyProfile.team")}</span>
      {team.map((member, index) => (
        <div key={index} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-sm">
          <span className="text-ink">
            {member.name} · <span className="text-muted">{member.role}</span>
          </span>
          <button
            type="button"
            onClick={() => onChange(team.filter((_, i) => i !== index))}
            className="text-xs text-muted hover:text-danger"
          >
            {t("common.remove")}
          </button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("profileTab.referenceName")}
          className={`${inputClass} flex-1`}
        />
        <input
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder={t("companyProfile.teamRole")}
          className={`${inputClass} flex-1`}
        />
        <PillButton
          type="button"
          tone="white"
          size="sm"
          onClick={() => {
            if (!name.trim()) return;
            onChange([...team, { name: name.trim(), role: role.trim() }]);
            setName("");
            setRole("");
          }}
        >
          {t("companyProfile.addMember")}
        </PillButton>
      </div>
    </div>
  );
}
