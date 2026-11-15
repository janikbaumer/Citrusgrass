"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// Signing up and signing in are one email-first screen now (design
// artboard 01), so /register just forwards there, keeping ?next= intact.
// The old ?role= param is dropped: account types are merged, and whether
// you post as a private person or a company is asked when you first
// create a listing.
function RegisterRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");

  useEffect(() => {
    router.replace(next ? `/login?mode=signup&next=${encodeURIComponent(next)}` : "/login?mode=signup");
  }, [next, router]);

  return null;
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterRedirect />
    </Suspense>
  );
}
