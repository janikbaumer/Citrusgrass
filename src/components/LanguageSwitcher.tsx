"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { UkFlagIcon } from "@/components/illustrations/UkFlagIcon";
import { SwissFlagIcon } from "@/components/illustrations/SwissFlagIcon";
import type { Language } from "@/lib/types";

const OPTIONS: {
  value: Language;
  labelKey: "languageSwitcher.english" | "languageSwitcher.german";
  Flag: typeof UkFlagIcon;
}[] = [
  { value: "en", labelKey: "languageSwitcher.english", Flag: UkFlagIcon },
  { value: "de", labelKey: "languageSwitcher.german", Flag: SwissFlagIcon },
];

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      {OPTIONS.map(({ value, labelKey, Flag }) => (
        <button
          key={value}
          type="button"
          onClick={() => setLanguage(value)}
          aria-label={t(labelKey)}
          aria-pressed={value === language}
          className={
            value === language
              ? "h-7 w-7 rounded-full ring-2 ring-accent ring-offset-2 ring-offset-surface transition"
              : "h-7 w-7 rounded-full ring-1 ring-line transition hover:ring-2 hover:ring-accent/50"
          }
        >
          <Flag className="h-full w-full rounded-full" />
        </button>
      ))}
    </div>
  );
}
