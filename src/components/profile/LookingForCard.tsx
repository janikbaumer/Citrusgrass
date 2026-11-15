"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { updateSearchPreferences } from "@/lib/user";

// "What I'm looking for" sits in the right rail of every profile tab in
// the design, so it lives in the tab shell rather than inside one tab.
export function LookingForCard() {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const prefs = profile?.searchPreferences;

  const [editing, setEditing] = useState(false);
  const [minRooms, setMinRooms] = useState(prefs?.minRooms ? String(prefs.minRooms) : "");
  const [maxRooms, setMaxRooms] = useState(prefs?.maxRooms ? String(prefs.maxRooms) : "");
  const [maxPrice, setMaxPrice] = useState(prefs?.maxPrice ? String(prefs.maxPrice) : "");
  const [locations, setLocations] = useState((prefs?.locations ?? []).join(", "));
  const [moveInFrom, setMoveInFrom] = useState(prefs?.moveInFrom ?? "");
  const [extras, setExtras] = useState((prefs?.extras ?? []).join(", "));
  const [saving, setSaving] = useState(false);

  if (!user || !profile) return null;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSearchPreferences(user!.uid, {
        minRooms: minRooms ? Number(minRooms) : undefined,
        maxRooms: maxRooms ? Number(maxRooms) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        locations: locations.split(",").map((s) => s.trim()).filter(Boolean),
        moveInFrom: moveInFrom || undefined,
        term: "long-term",
        extras: extras.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  const tags = [
    prefs?.minRooms ? `${prefs.minRooms}–${prefs.maxRooms ?? prefs.minRooms} ${t("propertyCard.rooms")}` : null,
    prefs?.maxPrice ? `${t("profileTab.upTo")} CHF ${prefs.maxPrice.toLocaleString("de-CH")}` : null,
    prefs?.locations?.length ? prefs.locations.join(" & ") : null,
    prefs?.moveInFrom ? `${t("profileTab.from")} ${prefs.moveInFrom}` : null,
    prefs?.term === "long-term" ? t("profileTab.longTerm") : null,
    ...(prefs?.extras ?? []),
  ].filter(Boolean) as string[];

  const inputClass =
    "w-full rounded-xl border border-line-strong bg-white px-3 py-2 text-sm focus:border-brand focus:outline-none";

  return (
    <aside className="rounded-[20px] bg-surface p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold text-ink">{t("profileTab.lookingFor")}</h2>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          aria-label={t("common.edit")}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-white text-brand transition hover:bg-surface"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
            <path d="M4 20h4l10-10-4-4L4 16z" />
            <path d="M13.5 6.5l4 4" />
          </svg>
        </button>
      </div>

      {!editing ? (
        tags.length === 0 ? (
          <p className="text-sm text-muted">{t("profileTab.noPreferences")}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span key={tag} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink">
                {tag}
              </span>
            ))}
          </div>
        )
      ) : (
        <form onSubmit={handleSave} className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder={t("profileTab.minRooms")}
              value={minRooms}
              onChange={(e) => setMinRooms(e.target.value)}
              className={inputClass}
            />
            <input
              type="number"
              min="0"
              step="0.5"
              placeholder={t("profileTab.maxRooms")}
              value={maxRooms}
              onChange={(e) => setMaxRooms(e.target.value)}
              className={inputClass}
            />
          </div>
          <input
            type="number"
            min="0"
            placeholder={t("profileTab.maxPrice")}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className={inputClass}
          />
          <input
            placeholder={t("profileTab.locations")}
            value={locations}
            onChange={(e) => setLocations(e.target.value)}
            className={inputClass}
          />
          <input
            type="date"
            value={moveInFrom}
            onChange={(e) => setMoveInFrom(e.target.value)}
            className={inputClass}
          />
          <input
            placeholder={t("profileTab.extras")}
            value={extras}
            onChange={(e) => setExtras(e.target.value)}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? t("common.saving") : t("common.save")}
          </button>
        </form>
      )}
    </aside>
  );
}
