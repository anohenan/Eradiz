interface EradizLogoProps {
  compact?: boolean;
}

export function EradizLogo({ compact = false }: EradizLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="7"
          fill="#0B101A"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1.5"
        />
        <path
          d="M9 10H23M9 16H19.5M9 22H23"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M19.5 16L23 12.5"
          stroke="#2563EB"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="23" cy="12.5" r="2" fill="#3B82F6" />
      </svg>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-white">
          Eradiz
        </span>
      )}
    </span>
  );
}
