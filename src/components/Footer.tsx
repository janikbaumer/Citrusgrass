"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

const LINKS = [
  { href: "/privacy", labelKey: "footer.privacy" },
  { href: "/terms", labelKey: "footer.terms" },
  { href: "/privacy", labelKey: "footer.cookies" },
] as const;

export function Footer() {
  const { t } = useLanguage();
  const year = String(new Date().getFullYear());

  return (
    <footer className="mt-auto border-t border-line bg-white px-5 py-7 text-[13px] text-muted sm:px-8 lg:px-12">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <span>{t("footer.copyright", { year })}</span>

        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {LINKS.map((link) => (
            <Link key={link.labelKey} href={link.href} className="hover:text-ink">
              {t(link.labelKey)}
            </Link>
          ))}
          <a href="mailto:info@citrusgrass.com" className="hover:text-ink">
            info@citrusgrass.com
          </a>
        </nav>
      </div>
    </footer>
  );
}
