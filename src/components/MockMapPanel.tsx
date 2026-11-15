import { formatCHF } from "@/lib/format";

// A decorative map panel, not a real interactive map - no map library or
// geocoding exists (properties have no lat/lng), and the design mockups'
// own "Map" areas are themselves just this level of fidelity (a dark panel
// with a couple of static labels), so this matches the spec rather than
// falling short of it.
export function MockMapPanel({
  pins,
  label,
}: {
  pins: { id: string; price: number }[];
  label: string;
}) {
  // Spread pins out over a few fixed positions so they don't overlap -
  // fine for up to a handful of listings, which is all the dashboard ever
  // shows at once ("New for you" caps at 3).
  const positions = [
    { top: "22%", left: "18%" },
    { top: "55%", left: "62%" },
    { top: "78%", left: "28%" },
    { top: "35%", left: "80%" },
  ];

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-ink">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, transparent 0 60px, rgba(255,255,255,0.06) 60px 64px)",
        }}
        aria-hidden="true"
      />
      <p className="absolute left-3 top-3 text-xs font-medium text-white/70">{label}</p>
      {pins.map((pin, index) => (
        <span
          key={pin.id}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-ink shadow-warm-sm"
          style={positions[index % positions.length]}
        >
          {formatCHF(pin.price)}
        </span>
      ))}
    </div>
  );
}

// The feed's wide map band (design artboard 03) - same decorative
// treatment as MockMapPanel, in the full-width proportions the feed uses,
// with the listing prices as pins and an "Open full map" affordance.
export function MockMapBand({
  pins,
  label,
  openLabel,
}: {
  pins: { id: string; price: number }[];
  label: string;
  openLabel: string;
}) {
  const positions = [
    { top: "30%", left: "22%" },
    { top: "58%", left: "48%" },
    { top: "38%", left: "71%" },
  ];

  return (
    <div
      className="relative h-[270px] w-full overflow-hidden rounded-[28px]"
      style={{
        backgroundColor: "#E3EBDD",
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0 2px, transparent 2px 96px), repeating-linear-gradient(0deg, rgba(255,255,255,0.55) 0 2px, transparent 2px 86px)",
      }}
    >
      <span
        aria-hidden="true"
        className="absolute left-[-10%] top-1/3 h-14 w-[120%] -rotate-6"
        style={{ background: "#CFE0E6" }}
      />
      <span
        aria-hidden="true"
        className="absolute bottom-6 left-10 h-32 w-56 rounded-[22px]"
        style={{ background: "#CFE3C6" }}
      />

      {pins.map((pin, index) => (
        <span
          key={pin.id}
          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-3.5 py-1.5 text-[13px] font-extrabold shadow-warm-sm ${
            index === 0 ? "bg-accent text-accent-ink" : "bg-white text-brand"
          }`}
          style={positions[index % positions.length]}
        >
          {formatCHF(pin.price)}
        </span>
      ))}

      <span className="absolute bottom-5 left-5 rounded-full bg-white px-4 py-2 text-[13px] font-bold text-ink">
        {label}
      </span>
      <span className="absolute bottom-5 right-5 rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-brand">
        {openLabel}
      </span>
    </div>
  );
}

export function MockMapAddressPanel({ address }: { address: string }) {
  return (
    <div className="flex aspect-[16/7] w-full items-center justify-center gap-2 rounded-2xl border border-line bg-bg text-sm font-medium text-muted">
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        className="h-4 w-4 shrink-0"
        aria-hidden="true"
      >
        <path d="M10 18s6-5.5 6-10a6 6 0 10-12 0c0 4.5 6 10 6 10z" />
        <circle cx="10" cy="8" r="2" />
      </svg>
      Map · {address}
    </div>
  );
}
