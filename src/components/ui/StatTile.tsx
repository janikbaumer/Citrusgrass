import type { ReactNode } from "react";

// The design's recurring stat block: a small uppercase label, one large
// display numeral, and an optional caption under it. Used as a filled
// tile on the profile Overview and bare (no fill) on the landlord
// dashboard's stat row.
export function StatTile({
  label,
  value,
  caption,
  filled = true,
}: {
  label: string;
  value: ReactNode;
  caption?: string;
  filled?: boolean;
}) {
  return (
    <div
      className={`flex flex-col gap-1 ${filled ? "rounded-xl bg-surface p-4" : "py-5"}`}
    >
      <span className="text-[11px] font-medium uppercase tracking-[0.07em] text-muted">{label}</span>
      <span
        className={`font-display font-extrabold leading-none text-ink ${filled ? "text-[28px]" : "text-[52px]"}`}
      >
        {value}
      </span>
      {caption && <span className="text-xs text-muted">{caption}</span>}
    </div>
  );
}
