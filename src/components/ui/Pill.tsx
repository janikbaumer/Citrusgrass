import type { ReactNode } from "react";

// The design's one badge shape, in the four fills it uses: lime for
// counts that want attention ("5 new"), soft lime for confirmed/positive
// state ("Published", "Debt extract"), neutral for inert state
// ("Draft"), and outline for the type/status chips on a photo.
export type PillTone = "lime" | "soft" | "neutral" | "outline" | "dark";

const TONES: Record<PillTone, string> = {
  lime: "bg-accent text-accent-ink font-bold",
  soft: "bg-accent-soft text-brand font-semibold",
  neutral: "bg-surface text-muted-strong font-semibold",
  outline: "border border-line-strong bg-white text-brand font-semibold",
  dark: "bg-ink text-white font-semibold",
};

export function Pill({
  children,
  tone = "soft",
  className = "",
}: {
  children: ReactNode;
  tone?: PillTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
