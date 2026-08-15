"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

const LINKS = [
  { href: "/terms", labelKey: "footer.terms" },
  { href: "/privacy", labelKey: "footer.privacy" },
] as const;

export function Footer() {
  const { t } = useLanguage();
  const year = String(new Date().getFullYear());

  return (
    <footer className="zest-glow-bottom mt-auto border-t border-line px-4 py-8 text-sm text-muted sm:px-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <a href="mailto:info@citrusgrass.com" className="hover:text-ink">
          info@citrusgrass.com
        </a>

        <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-end">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-ink">
              {t(link.labelKey)}
            </Link>
          ))}
        </nav>
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        {t("footer.copyright", { year })}
      </p>
    </footer>
  );
}
