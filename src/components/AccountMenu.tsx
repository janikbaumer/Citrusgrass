"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Avatar } from "@/components/Avatar";
import type { UserRole } from "@/lib/types";

export function AccountMenu({ role }: { role: UserRole }) {
  const { profile, signOut } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  if (!profile) return null;

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={t("roleNav.accountMenu")}
        className="block rounded-full transition hover:opacity-80"
      >
        <Avatar profile={profile} className="h-8 w-8" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-10 mt-2 w-44 rounded-xl border border-line bg-surface py-1 shadow-warm">
          <Link
            href={`/${role}/profile`}
            onClick={() => setOpen(false)}
            className="block px-3 py-2 text-sm text-ink hover:bg-bg"
          >
            {t("roleNav.profile")}
          </Link>
          <Link
            href={`/${role}/settings`}
            onClick={() => setOpen(false)}
            className="block px-3 py-2 text-sm text-ink hover:bg-bg"
          >
            {t("roleNav.settings")}
          </Link>
          <div className="my-1 border-t border-line" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-bg"
          >
            {t("roleNav.signOut")}
          </button>
        </div>
      )}
    </div>
  );
}
