export function UkFlagIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 30"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="60" height="30" fill="#00247d" />
      <g stroke="#fff" strokeWidth="6">
        <path d="M0,0 L60,30 M60,0 L0,30" />
      </g>
      <g stroke="#cf142b" strokeWidth="2.5">
        <path d="M0,0 L60,30 M60,0 L0,30" />
      </g>
      <g stroke="#fff" strokeWidth="10">
        <path d="M30,0 V30 M0,15 H60" />
      </g>
      <g stroke="#cf142b" strokeWidth="6">
        <path d="M30,0 V30 M0,15 H60" />
      </g>
    </svg>
  );
}
