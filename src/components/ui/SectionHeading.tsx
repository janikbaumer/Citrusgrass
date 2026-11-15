import type { ReactNode } from "react";

// A section title with an optional right-aligned aside ("Newest first",
// "See all", "Published first"), as every list section in the design has.
export function SectionHeading({
  title,
  aside,
  size = "md",
}: {
  title: string;
  aside?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = { sm: "text-xl", md: "text-[30px]", lg: "text-[40px]" };
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3">
      <h2 className={`font-display font-extrabold text-brand ${sizes[size]}`}>{title}</h2>
      {aside && <span className="text-sm text-muted">{aside}</span>}
    </div>
  );
}
