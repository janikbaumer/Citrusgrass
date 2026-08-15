export function SwissFlagIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="32" height="32" fill="#d52b1e" />
      <rect x="13" y="6" width="6" height="20" fill="#fff" />
      <rect x="6" y="13" width="20" height="6" fill="#fff" />
    </svg>
  );
}
