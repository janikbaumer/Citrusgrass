// No property-photo upload/Storage feature exists yet - every "photo" slot
// on a card or the detail-page gallery renders this instead of a real
// image, matching the design mockups themselves (their own photo areas are
// gray placeholder boxes labeled e.g. "Listing photo"/"Main photo").
export function ImagePlaceholder({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center gap-1.5 bg-bg text-xs font-medium text-muted ${className}`}
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        className="h-4 w-4 shrink-0"
        aria-hidden="true"
      >
        <rect x="2.5" y="4" width="15" height="12" rx="1.5" />
        <circle cx="7" cy="8.5" r="1.5" />
        <path d="M17.5 13.5l-4.5-4-6 5.5" />
      </svg>
      {label}
    </div>
  );
}
