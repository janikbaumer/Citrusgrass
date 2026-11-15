"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { BrandLink } from "@/components/BrandLink";

const LINKS = [
  { href: "/browse", labelKey: "publicHeader.browse" },
  { href: "/about", labelKey: "publicHeader.about" },
  { href: "/faq", labelKey: "publicHeader.faq" },
  { href: "/contact", labelKey: "publicHeader.contact" },
] as const;

export function PublicHeader({ active }: { active?: (typeof LINKS)[number]["href"] }) {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-line bg-white px-5 sm:px-8 lg:px-12">
      <div className="mx-auto flex h-[76px] w-full max-w-[1240px] items-center justify-between gap-6">
        <BrandLink className="font-display text-2xl font-extrabold text-ink" />

        <nav className="hidden items-center gap-7 md:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-[15px] font-semibold ${link.href === active ? "text-brand" : "text-muted-strong hover:text-ink"}`}
            >
              {t(link.labelKey)}
            </Link>
          ))}
          <Link
            href="/login"
            className="flex h-11 items-center rounded-full bg-brand px-5 text-sm font-extrabold text-white transition hover:bg-brand-hover"
          >
            {t("common.logIn")}
          </Link>
          <LanguageSwitcher />
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label={t("common.menu")}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink md:hidden"
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className="h-5 w-5"
          >
            <path d="M3 5.5h14M3 10h14M3 14.5h14" />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <nav className="mx-auto flex w-full max-w-[1240px] flex-col items-start gap-4 border-t border-line py-4 text-[15px] font-semibold text-muted-strong md:hidden">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`text-[15px] font-semibold ${link.href === active ? "text-brand" : "text-muted-strong hover:text-ink"}`}
            >
              {t(link.labelKey)}
            </Link>
          ))}
          <Link href="/login" onClick={() => setMenuOpen(false)} className="text-brand">
            {t("common.logIn")}
          </Link>
          <LanguageSwitcher />
        </nav>
      )}
    </header>
  );
}
