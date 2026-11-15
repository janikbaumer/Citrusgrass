"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Avatar } from "@/components/Avatar";
import type { TranslationKey } from "@/lib/i18n/en";

// The one signed-in header the design uses on every screen. The two
// contexts differ only in their first links and the label on the lime
// action - they are views of the same account, not two kinds of user
// (see useRequireAccount).
type HeaderContext = "renter" | "lister";

const LINKS: Record<HeaderContext, { href: string; labelKey: TranslationKey; dot?: boolean }[]> = {
  renter: [
    { href: "/browse", labelKey: "nav.search" },
    { href: "/notifications", labelKey: "nav.notifications", dot: true },
  ],
  lister: [
    { href: "/landlord/dashboard", labelKey: "nav.dashboard" },
    { href: "/landlord/properties", labelKey: "nav.applicants" },
    { href: "/notifications", labelKey: "nav.notifications", dot: true },
  ],
};

// Notifications is in the design but has no backend behind it yet, so it
// renders as inert text rather than a link that 404s. (Chats was removed
// from the header entirely for now.)
const INERT = new Set(["/notifications"]);

// Both views belong to the same account, so the switch just moves between
// the two dashboards; the header's context follows from the route.
const VIEWS: { context: HeaderContext; href: string; labelKey: TranslationKey }[] = [
  { context: "renter", href: "/tenant/dashboard", labelKey: "nav.viewRenting" },
  { context: "lister", href: "/landlord/dashboard", labelKey: "nav.viewListing" },
];

function ViewSwitch({ context }: { context: HeaderContext }) {
  const { t } = useLanguage();
  return (
    <div
      role="group"
      aria-label={t("nav.switchView")}
      className="flex rounded-full border border-line-strong p-1 text-sm font-bold"
    >
      {VIEWS.map((view) => {
        const active = view.context === context;
        return (
          <Link
            key={view.context}
            href={view.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3.5 py-1.5 transition ${
              active ? "bg-brand text-white" : "text-muted-strong hover:text-ink"
            }`}
          >
            {t(view.labelKey)}
          </Link>
        );
      })}
    </div>
  );
}

export function AppHeader({ context }: { context: HeaderContext }) {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu on navigation by adjusting state during render
  // rather than in an effect, the pattern used elsewhere in this codebase.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const links = LINKS[context];
  const createHref = "/landlord/properties/new";
  const createLabel = context === "lister" ? t("nav.newListing") : t("nav.createListing");

  return (
    <header className="border-b border-line bg-white px-5 sm:px-8 lg:px-12">
      <div className="mx-auto flex h-[76px] w-full max-w-[1240px] items-center justify-between gap-6">
        <Link
          href={VIEWS.find((view) => view.context === context)!.href}
          className="font-display text-2xl font-extrabold text-ink"
        >
          {t("publicHeader.brand")}
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <ViewSwitch context={context} />

          {links.map((link) =>
            INERT.has(link.href) ? (
              <span
                key={link.href}
                aria-disabled="true"
                title={t("nav.comingSoon")}
                className="flex cursor-default items-center text-[15px] font-semibold text-muted-strong/60"
              >
                {t(link.labelKey)}
                {link.dot && (
                  <span className="ml-1.5 h-2 w-2 rounded-full bg-accent ring-1 ring-brand" />
                )}
              </span>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center text-[15px] font-semibold ${
                  isActive(link.href) ? "text-brand" : "text-muted-strong hover:text-ink"
                }`}
              >
                {t(link.labelKey)}
              </Link>
            )
          )}

          <Link
            href={createHref}
            className="flex h-11 items-center rounded-full bg-accent px-5 text-sm font-extrabold text-accent-ink transition hover:bg-accent-hover"
          >
            {createLabel}
          </Link>

          {profile && (
            <Link href="/tenant/profile" aria-label={t("nav.openProfile")}>
              <Avatar
                profile={profile}
                className="h-11 w-11 text-[15px] font-extrabold ring-[3px] ring-accent"
              />
            </Link>
          )}

          <LanguageSwitcher />

          {/* After sign-out, the layout's useRequireAccount guard redirects to /login. */}
          <button
            type="button"
            onClick={() => signOut()}
            className="text-[15px] font-semibold text-muted-strong hover:text-ink"
          >
            {t("roleNav.signOut")}
          </button>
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
          <ViewSwitch context={context} />
          {links
            .filter((link) => !INERT.has(link.href))
            .map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-ink">
                {t(link.labelKey)}
              </Link>
            ))}
          <Link href={createHref} className="hover:text-ink">
            {createLabel}
          </Link>
          <Link href="/tenant/profile" className="hover:text-ink">
            {t("roleNav.profile")}
          </Link>
          <Link href="/tenant/settings" className="hover:text-ink">
            {t("roleNav.settings")}
          </Link>
          <LanguageSwitcher />
          <button type="button" onClick={() => signOut()} className="hover:text-ink">
            {t("roleNav.signOut")}
          </button>
        </nav>
      )}
    </header>
  );
}
