import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  // Only static-export for `next build` (i.e. for deployment). Skipping it
  // for `next dev` keeps dynamicParams unrestricted locally, so the three
  // dynamic routes (apply/[propertyId], landlord/properties/[id], .../edit)
  // can still be dev-tested with arbitrary real IDs instead of only the
  // "placeholder" param used for the static export shell.
  if (phase === PHASE_PRODUCTION_BUILD) {
    return { output: "export" };
  }
  return {
    allowedDevOrigins: process.env.TAILSCALE_HOSTNAME
      ? [process.env.TAILSCALE_HOSTNAME]
      : [],
    // Mirrors the production Caddyfile's `handle_path /api/*` reverse proxy
    // to the backend/ container, so features like viewing-slot-cancellation
    // emails are testable against `npm run dev` too. Static export can't use
    // rewrites, but this branch never runs during a production build.
    async rewrites() {
      return [{ source: "/api/:path*", destination: "http://127.0.0.1:8001/:path*" }];
    },
  };
}
