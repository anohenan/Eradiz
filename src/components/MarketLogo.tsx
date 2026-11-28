import { useId } from "react";

export type MarketLogoSize = "xs" | "sm" | "md" | "lg" | "xl";

interface MarketLogoProps {
  symbol: string;
  name?: string;
  size?: MarketLogoSize;
  className?: string;
}

const SIZE_CLASSES: Record<MarketLogoSize, string> = {
  xs: "w-6 h-6",
  sm: "w-8 h-8",
  md: "w-11 h-11",
  lg: "w-14 h-14",
  xl: "w-18 h-18",
};

type FlagCode = "EU" | "US" | "GB" | "JP" | "CH" | "AU" | "CA" | "NZ" | "FR" | "DE" | "HK";

function FlagCircle({
  code,
  cx,
  cy,
  r,
  clipId,
}: {
  code: FlagCode;
  cx: number;
  cy: number;
  r: number;
  clipId: string;
}) {
  const x0 = cx - r;
  const y0 = cy - r;
  const d = r * 2;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {code === "EU" && (
          <>
            <rect x={x0} y={y0} width={d} height={d} fill="#003399" />
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * Math.PI * 2) / 12 - Math.PI / 2;
              const sx = cx + Math.cos(angle) * (r * 0.62);
              const sy = cy + Math.sin(angle) * (r * 0.62);
              return (
                <circle key={i} cx={sx} cy={sy} r={r * 0.095} fill="#FFCC00" />
              );
            })}
          </>
        )}

        {code === "US" && (
          <>
            <rect x={x0} y={y0} width={d} height={d} fill="#FFFFFF" />
            {[0, 2, 4, 6, 8, 10, 12].map((idx) => (
              <rect
                key={idx}
                x={x0}
                y={y0 + (d / 13) * idx}
                width={d}
                height={d / 13}
                fill="#B22234"
              />
            ))}
            <rect x={x0} y={y0} width={d * 0.52} height={d * 0.54} fill="#3C3B6E" />
            {[0.14, 0.28, 0.42].map((rx) =>
              [0.14, 0.28, 0.42].map((ry) => (
                <circle
                  key={`${rx}-${ry}`}
                  cx={x0 + d * rx}
                  cy={y0 + d * ry}
                  r={r * 0.055}
                  fill="#FFFFFF"
                />
              ))
            )}
          </>
        )}

        {code === "GB" && (
          <>
            <rect x={x0} y={y0} width={d} height={d} fill="#012169" />
            <path
              d={`M ${x0} ${y0} L ${x0 + d} ${y0 + d} M ${x0 + d} ${y0} L ${x0} ${y0 + d}`}
              stroke="#FFFFFF"
              strokeWidth={d * 0.2}
            />
            <path
              d={`M ${x0} ${y0} L ${x0 + d} ${y0 + d} M ${x0 + d} ${y0} L ${x0} ${y0 + d}`}
              stroke="#C8102E"
              strokeWidth={d * 0.09}
            />
            <path
              d={`M ${cx} ${y0} V ${y0 + d} M ${x0} ${cy} H ${x0 + d}`}
              stroke="#FFFFFF"
              strokeWidth={d * 0.3}
            />
            <path
              d={`M ${cx} ${y0} V ${y0 + d} M ${x0} ${cy} H ${x0 + d}`}
              stroke="#C8102E"
              strokeWidth={d * 0.17}
            />
          </>
        )}

        {code === "JP" && (
          <>
            <rect x={x0} y={y0} width={d} height={d} fill="#FFFFFF" />
            <circle cx={cx} cy={cy} r={r * 0.46} fill="#BC002D" />
          </>
        )}

        {code === "CH" && (
          <>
            <rect x={x0} y={y0} width={d} height={d} fill="#D52B1E" />
            <rect
              x={cx - r * 0.17}
              y={cy - r * 0.54}
              width={r * 0.34}
              height={r * 1.08}
              fill="#FFFFFF"
            />
            <rect
              x={cx - r * 0.54}
              y={cy - r * 0.17}
              width={r * 1.08}
              height={r * 0.34}
              fill="#FFFFFF"
            />
          </>
        )}

        {code === "AU" && (
          <>
            <rect x={x0} y={y0} width={d} height={d} fill="#00008B" />
            <rect x={x0} y={y0} width={d * 0.54} height={d * 0.5} fill="#012169" />
            <path
              d={`M ${x0} ${y0} L ${x0 + d * 0.54} ${y0 + d * 0.5} M ${x0 + d * 0.54} ${y0} L ${x0} ${y0 + d * 0.5}`}
              stroke="#FFFFFF"
              strokeWidth={d * 0.09}
            />
            <path
              d={`M ${x0 + d * 0.27} ${y0} V ${y0 + d * 0.5} M ${x0} ${y0 + d * 0.25} H ${x0 + d * 0.54}`}
              stroke="#FFFFFF"
              strokeWidth={d * 0.14}
            />
            <path
              d={`M ${x0 + d * 0.27} ${y0} V ${y0 + d * 0.5} M ${x0} ${y0 + d * 0.25} H ${x0 + d * 0.54}`}
              stroke="#C8102E"
              strokeWidth={d * 0.08}
            />
            <circle cx={x0 + d * 0.27} cy={y0 + d * 0.74} r={r * 0.14} fill="#FFFFFF" />
            <circle cx={x0 + d * 0.76} cy={y0 + d * 0.3} r={r * 0.08} fill="#FFFFFF" />
            <circle cx={x0 + d * 0.82} cy={y0 + d * 0.52} r={r * 0.08} fill="#FFFFFF" />
            <circle cx={x0 + d * 0.68} cy={y0 + d * 0.62} r={r * 0.08} fill="#FFFFFF" />
            <circle cx={x0 + d * 0.76} cy={y0 + d * 0.78} r={r * 0.09} fill="#FFFFFF" />
          </>
        )}

        {code === "CA" && (
          <>
            <rect x={x0} y={y0} width={d} height={d} fill="#FFFFFF" />
            <rect x={x0} y={y0} width={d * 0.27} height={d} fill="#D80621" />
            <rect x={x0 + d * 0.73} y={y0} width={d * 0.27} height={d} fill="#D80621" />
            <path
              d={`M ${cx} ${cy - r * 0.46} L ${cx + r * 0.11} ${cy - r * 0.16} L ${cx + r * 0.36} ${cy - r * 0.22} L ${cx + r * 0.22} ${cy + r * 0.04} L ${cx + r * 0.34} ${cy + r * 0.15} L ${cx + r * 0.06} ${cy + r * 0.17} L ${cx + r * 0.04} ${cy + r * 0.44} L ${cx - r * 0.04} ${cy + r * 0.44} L ${cx - r * 0.06} ${cy + r * 0.17} L ${cx - r * 0.34} ${cy + r * 0.15} L ${cx - r * 0.22} ${cy + r * 0.04} L ${cx - r * 0.36} ${cy - r * 0.22} L ${cx - r * 0.11} ${cy - r * 0.16} Z`}
              fill="#D80621"
            />
          </>
        )}

        {code === "NZ" && (
          <>
            <rect x={x0} y={y0} width={d} height={d} fill="#00247D" />
            <rect x={x0} y={y0} width={d * 0.54} height={d * 0.5} fill="#012169" />
            <path
              d={`M ${x0 + d * 0.27} ${y0} V ${y0 + d * 0.5} M ${x0} ${y0 + d * 0.25} H ${x0 + d * 0.54}`}
              stroke="#FFFFFF"
              strokeWidth={d * 0.14}
            />
            <path
              d={`M ${x0 + d * 0.27} ${y0} V ${y0 + d * 0.5} M ${x0} ${y0 + d * 0.25} H ${x0 + d * 0.54}`}
              stroke="#C8102E"
              strokeWidth={d * 0.08}
            />
            <circle cx={x0 + d * 0.74} cy={y0 + d * 0.32} r={r * 0.09} fill="#CC142B" stroke="#FFFFFF" strokeWidth={r * 0.03} />
            <circle cx={x0 + d * 0.84} cy={y0 + d * 0.52} r={r * 0.09} fill="#CC142B" stroke="#FFFFFF" strokeWidth={r * 0.03} />
            <circle cx={x0 + d * 0.65} cy={y0 + d * 0.56} r={r * 0.09} fill="#CC142B" stroke="#FFFFFF" strokeWidth={r * 0.03} />
            <circle cx={x0 + d * 0.74} cy={y0 + d * 0.78} r={r * 0.1} fill="#CC142B" stroke="#FFFFFF" strokeWidth={r * 0.03} />
          </>
        )}

        {code === "FR" && (
          <>
            <rect x={x0} y={y0} width={d / 3} height={d} fill="#0055A4" />
            <rect x={x0 + d / 3} y={y0} width={d / 3} height={d} fill="#FFFFFF" />
            <rect x={x0 + (d * 2) / 3} y={y0} width={d / 3} height={d} fill="#EF4135" />
          </>
        )}

        {code === "DE" && (
          <>
            <rect x={x0} y={y0} width={d} height={d / 3} fill="#0B0B0B" />
            <rect x={x0} y={y0 + d / 3} width={d} height={d / 3} fill="#DD0000" />
            <rect x={x0} y={y0 + (d * 2) / 3} width={d} height={d / 3} fill="#FFCE00" />
          </>
        )}

        {code === "HK" && (
          <>
            <rect x={x0} y={y0} width={d} height={d} fill="#DE2910" />
            {Array.from({ length: 5 }).map((_, i) => {
              const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
              return (
                <ellipse
                  key={i}
                  cx={cx + Math.cos(a) * (r * 0.34)}
                  cy={cy + Math.sin(a) * (r * 0.34)}
                  rx={r * 0.16}
                  ry={r * 0.25}
                  transform={`rotate(${(i * 72)}, ${cx + Math.cos(a) * (r * 0.34)}, ${cy + Math.sin(a) * (r * 0.34)})`}
                  fill="#FFFFFF"
                />
              );
            })}
          </>
        )}
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
    </g>
  );
}

function currencyToFlag(code: string): FlagCode | null {
  switch (code) {
    case "EUR":
      return "EU";
    case "USD":
      return "US";
    case "GBP":
      return "GB";
    case "JPY":
      return "JP";
    case "CHF":
      return "CH";
    case "AUD":
      return "AU";
    case "CAD":
      return "CA";
    case "NZD":
      return "NZ";
    default:
      return null;
  }
}

export function getMarketAccentColor(symbol: string, name = ""): string {
  const s = `${symbol} ${name}`.toLowerCase();
  if (s.includes("btc") || s.includes("bitcoin")) return "#F7931A";
  if (s.includes("eth") || s.includes("ethereum")) return "#627EEA";
  if (s.includes("sol") || s.includes("solana")) return "#14F195";
  if (s.includes("xrp") || s.includes("ripple")) return "#38BDF8";
  if (s.includes("bnb")) return "#F3BA2F";
  if (s.includes("ada") || s.includes("cardano")) return "#2563EB";
  if (s.includes("avax") || s.includes("avalanche")) return "#E84142";
  if (s.includes("doge")) return "#C2A633";
  if (s.includes("link") || s.includes("chainlink")) return "#375BD2";
  if (s.includes("ton")) return "#0098EA";
  if (s.includes("dot") || s.includes("polkadot")) return "#E6007A";
  if (s.includes("xau") || s.includes("gold") || /\bor\b/.test(s)) return "#EAB308";
  if (s.includes("xag") || s.includes("silver") || s.includes("argent")) return "#CBD5E1";
  if (s.includes("copper") || s.includes("cuivre")) return "#D97706";
  if (s.includes("wti") || s.includes("brent") || s.includes("pétrole")) return "#F59E0B";
  if (s.includes("ngas") || s.includes("gaz")) return "#38BDF8";
  if (s.includes("nvda") || s.includes("nvidia")) return "#76B900";
  if (s.includes("tsla") || s.includes("tesla")) return "#E31937";
  if (s.includes("aapl") || s.includes("apple")) return "#E2E8F0";
  if (s.includes("msft") || s.includes("microsoft")) return "#00A4EF";
  if (s.includes("amzn") || s.includes("amazon")) return "#FF9900";
  if (s.includes("meta")) return "#0668E1";
  if (s.includes("googl") || s.includes("alphabet")) return "#4285F4";
  if (s.includes("lvmh")) return "#D4AF37";
  if (s.includes("tte") || s.includes("totalenergies")) return "#EF4444";
  if (s.includes("air") || s.includes("airbus")) return "#2563EB";
  if (s.includes("nas100") || s.includes("nasdaq")) return "#0090BA";
  if (s.includes("spx") || s.includes("s&p")) return "#E11D48";
  if (s.includes("dax") || s.includes("ger40")) return "#FACC15";
  if (s.includes("cac")) return "#3B82F6";
  return "#2563EB";
}

export function MarketLogo({
  symbol,
  name = "",
  size = "md",
  className = "",
}: MarketLogoProps) {
  const uid = useId().replace(/:/g, "");
  const cleanSym = symbol.toUpperCase().trim();
  const q = `${symbol} ${name}`.toLowerCase();
  const sizeCls = SIZE_CLASSES[size];

  // 1. CRYPTOCURRENCIES — Official Vector Emblems
  if (q.includes("btc") || q.includes("bitcoin")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#F7931A" />
        <g transform="rotate(14 32 32)">
          <path
            d="M25 18h10.5c4.6 0 7.7 2.2 7.7 6.1 0 2.7-1.6 4.7-4.1 5.5 3.3.7 5.3 3 5.3 6.3 0 4.6-3.7 7.1-9.2 7.1H25V18zm5.3 4.3v6h4.4c2.1 0 3.4-1.1 3.4-3s-1.3-3-3.4-3h-4.4zm0 10.1v6.4h5.1c2.4 0 3.8-1.1 3.8-3.2s-1.4-3.2-3.8-3.2h-5.1z"
            fill="#FFFFFF"
          />
          <rect x="28.5" y="12.5" width="3.2" height="6" fill="#FFFFFF" />
          <rect x="34.5" y="12.5" width="3.2" height="6" fill="#FFFFFF" />
          <rect x="28.5" y="42.5" width="3.2" height="6.2" fill="#FFFFFF" />
          <rect x="34.5" y="42.5" width="3.2" height="6.2" fill="#FFFFFF" />
        </g>
      </svg>
    );
  }

  if (q.includes("eth") || q.includes("ethereum")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#627EEA" />
        <polygon points="32,12 32,27.2 44.5,32.7" fill="rgba(255,255,255,0.65)" />
        <polygon points="32,12 19.5,32.7 32,27.2" fill="#FFFFFF" />
        <polygon points="32,42.2 32,52.5 44.5,35.2" fill="rgba(255,255,255,0.65)" />
        <polygon points="32,52.5 32,42.2 19.5,35.2" fill="#FFFFFF" />
        <polygon points="32,39.8 44.5,32.7 32,27.2" fill="rgba(255,255,255,0.35)" />
        <polygon points="19.5,32.7 32,39.8 32,27.2" fill="rgba(255,255,255,0.82)" />
      </svg>
    );
  }

  if (q.includes("sol") || q.includes("solana")) {
    const gradId = `sol-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9945FF" />
            <stop offset="50%" stopColor="#19FB9B" />
            <stop offset="100%" stopColor="#00FFA3" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="#0D1322" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
        <path d="M19 22.5 L23.5 18 H46 L41.5 22.5 Z" fill={`url(#${gradId})`} />
        <path d="M45 34 L40.5 29.5 H18 L22.5 34 Z" fill={`url(#${gradId})`} />
        <path d="M19 45.5 L23.5 41 H46 L41.5 45.5 Z" fill={`url(#${gradId})`} />
      </svg>
    );
  }

  if (q.includes("xrp") || q.includes("ripple")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#131A26" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
        <path
          d="M17 19 h5.5 l9.5 9.6 9.5-9.6 H47 L34.6 31.3 a3.6 3.6 0 0 1-5.2 0 L17 19z"
          fill="#FFFFFF"
        />
        <path
          d="M47 45 h-5.5 l-9.5-9.6 -9.5 9.6 H17 l12.4-12.3 a3.6 3.6 0 0 1 5.2 0 L47 45z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (q.includes("bnb")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#F3BA2F" />
        <g fill="#FFFFFF">
          <polygon points="32,14 42.5,24.5 38.2,28.8 32,22.6 25.8,28.8 21.5,24.5" />
          <polygon points="32,50 42.5,39.5 38.2,35.2 32,41.4 25.8,35.2 21.5,39.5" />
          <polygon points="18.2,27.8 22.4,32 18.2,36.2 14,32" />
          <polygon points="45.8,27.8 50,32 45.8,36.2 41.6,32" />
          <polygon points="32,26.8 37.2,32 32,37.2 26.8,32" />
        </g>
      </svg>
    );
  }

  if (q.includes("ada") || q.includes("cardano")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#0033AD" />
        {Array.from({ length: 6 }).map((_, i) => {
          const a = (i * Math.PI) / 3;
          return (
            <g key={i} fill="#FFFFFF">
              <circle cx={32 + Math.cos(a) * 8.5} cy={32 + Math.sin(a) * 8.5} r="3.1" />
              <circle cx={32 + Math.cos(a + Math.PI / 6) * 15} cy={32 + Math.sin(a + Math.PI / 6) * 15} r="2.1" />
              <circle cx={32 + Math.cos(a) * 20} cy={32 + Math.sin(a) * 20} r="1.5" />
            </g>
          );
        })}
      </svg>
    );
  }

  if (q.includes("avax") || q.includes("avalanche")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#E84142" />
        <path
          d="M20.5 43.5 L31.2 21.5 c.6-1.2 2.2-1.2 2.8 0 l3.3 6.8 c.4.8.4 1.8 0 2.6 l-6.6 13.6 c-.5 1-1.5 1.5-2.6 1.5 h-5.6 c-1.5 0-2.6-1.4-2-2.5z"
          fill="#FFFFFF"
        />
        <path
          d="M36.5 43.5 l4-7.8 c.6-1.1 2.2-1.1 2.8 0 l4 7.8 c.6 1.1-.2 2.5-1.4 2.5 h-8 c-1.2 0-2-1.4-1.4-2.5z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (q.includes("doge") || q.includes("dogecoin")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#C2A633" />
        <text
          x="32"
          y="42"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="30"
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          Ð
        </text>
      </svg>
    );
  }

  if (q.includes("link") || q.includes("chainlink")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#375BD2" />
        <polygon
          points="32,14 47.6,23 47.6,41 32,50 16.4,41 16.4,23"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.2"
          strokeLinejoin="miter"
        />
      </svg>
    );
  }

  if (q.includes("toncoin") || cleanSym.startsWith("TON")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#0098EA" />
        <path
          d="M21 20 h22 c2.4 0 3.9 2.6 2.7 4.7 L34.2 44.5 c-1 1.7-3.4 1.7-4.4 0 L18.3 24.7 C17.1 22.6 18.6 20 21 20z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        <line x1="32" y1="20" x2="32" y2="45" stroke="#FFFFFF" strokeWidth="3.6" />
      </svg>
    );
  }

  if (q.includes("ltc") || q.includes("litecoin")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#345D9D" />
        <path d="M26 17 h6.5 l-4.2 15.2 4.8-1.8 -1.2 4.2 -4.8 1.8 -1.2 4.6 h15.5 l-1.5 5.5 H18.5 l3.2-11.5 -3.5 1.3 1.2-4.2 3.5-1.3 z" fill="#FFFFFF" />
      </svg>
    );
  }

  if (q.includes("dot") || q.includes("polkadot")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#E6007A" />
        {Array.from({ length: 6 }).map((_, i) => {
          const a = (i * Math.PI) / 3 - Math.PI / 2;
          return (
            <ellipse
              key={i}
              cx={32 + Math.cos(a) * 14.5}
              cy={32 + Math.sin(a) * 14.5}
              rx="4.6"
              ry="6"
              transform={`rotate(${i * 60}, ${32 + Math.cos(a) * 14.5}, ${32 + Math.sin(a) * 14.5})`}
              fill="#FFFFFF"
            />
          );
        })}
      </svg>
    );
  }

  if (q.includes("sui")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#4DA2FF" />
        <path
          d="M32 14 C32 14 45 28 45 37.5 A13 13 0 0 1 19 37.5 C19 28 32 14 32 14 Z"
          fill="#FFFFFF"
        />
        <path
          d="M26 35 C28 32 35 32 38 37"
          fill="none"
          stroke="#4DA2FF"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 2. FOREX PAIRS — TradingView Overlapping Official Circular Flags
  const pairMatch = cleanSym.match(/^([A-Z]{3})\/([A-Z]{3})$/);
  if (pairMatch) {
    const f1 = currencyToFlag(pairMatch[1]);
    const f2 = currencyToFlag(pairMatch[2]);
    if (f1 && f2) {
      return (
        <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
          <FlagCircle code={f1} cx={23} cy={25} r={19} clipId={`f1-${uid}`} />
          <circle cx={41} cy={39} r={21} fill="#080D18" />
          <FlagCircle code={f2} cx={41} cy={39} r={19} clipId={`f2-${uid}`} />
        </svg>
      );
    }
  }

  if (q.includes("dxy") || (q.includes("dollar") && !q.includes("or"))) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <FlagCircle code="US" cx={26} cy={28} r={21} clipId={`dxy-${uid}`} />
        <circle cx={45} cy={44} r={15} fill="#0B101A" stroke="#2563EB" strokeWidth="2.5" />
        <text
          x="45"
          y="50"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="17"
          fontWeight="800"
          fontFamily="ui-monospace, monospace"
        >
          $
        </text>
      </svg>
    );
  }

  // 3. COMMODITIES & PRECIOUS METALS — Official TradingView Metallic & Energy Emblems
  if (q.includes("xau") || q.includes("gold") || /\bor\b/.test(q)) {
    const gId = `au-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <defs>
          <linearGradient id={gId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill={`url(#${gId})`} />
        <polygon points="18,41 23,28 41,28 46,41" fill="#FEF08A" stroke="#78350F" strokeWidth="1.5" />
        <polygon points="23,28 26,22 38,22 41,28" fill="#FDE047" />
        <text
          x="32"
          y="38.5"
          textAnchor="middle"
          fill="#78350F"
          fontSize="11.5"
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          Au
        </text>
      </svg>
    );
  }

  if (q.includes("xag") || q.includes("silver") || q.includes("argent")) {
    const gId = `ag-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <defs>
          <linearGradient id={gId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill={`url(#${gId})`} />
        <polygon points="18,41 23,28 41,28 46,41" fill="#F1F5F9" stroke="#334155" strokeWidth="1.5" />
        <text x="32" y="38.5" textAnchor="middle" fill="#1E293B" fontSize="11.5" fontWeight="800">
          Ag
        </text>
      </svg>
    );
  }

  if (q.includes("xpt") || q.includes("platine") || q.includes("platinum") || q.includes("xpd") || q.includes("palladium")) {
    const label = q.includes("xpd") || q.includes("palladium") ? "Pd" : "Pt";
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#334155" stroke="#CBD5E1" strokeWidth="2.5" />
        <text x="32" y="39" textAnchor="middle" fill="#F8FAFC" fontSize="22" fontWeight="800">
          {label}
        </text>
      </svg>
    );
  }

  if (q.includes("copper") || q.includes("cuivre")) {
    const gId = `cu-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <defs>
          <linearGradient id={gId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="55%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#7C2D12" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill={`url(#${gId})`} />
        <text x="32" y="39" textAnchor="middle" fill="#FFF7ED" fontSize="22" fontWeight="800">
          Cu
        </text>
      </svg>
    );
  }

  if (q.includes("wti") || q.includes("brent") || q.includes("pétrole") || q.includes("petrole") || q.includes("oil")) {
    const isBrent = q.includes("brent");
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#111827" stroke={isBrent ? "#38BDF8" : "#F59E0B"} strokeWidth="2.5" />
        <path
          d="M32 14 C32 14 45 29 45 38.5 A13 13 0 0 1 19 38.5 C19 29 32 14 32 14 Z"
          fill={isBrent ? "#0EA5E9" : "#F59E0B"}
        />
        <path
          d="M27 38 A6 6 0 0 0 33 44"
          fill="none"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (q.includes("ngas") || q.includes("gaz") || q.includes("natural gas")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#0C1B33" stroke="#38BDF8" strokeWidth="2.2" />
        <path
          d="M32 13 C39 22 45 28 45 37 A13 13 0 0 1 19 37 C19 28 26 22 32 13 Z"
          fill="#38BDF8"
        />
        <path
          d="M32 27 C36 32 38 35 38 39 A6 6 0 0 1 26 39 C26 35 28 32 32 27 Z"
          fill="#E0F2FE"
        />
      </svg>
    );
  }

  if (q.includes("coffee") || q.includes("café") || q.includes("cafe") || q.includes("cocoa") || q.includes("cacao")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#5C3A21" stroke="#D6A97A" strokeWidth="2" />
        <ellipse cx="32" cy="32" rx="12" ry="16" transform="rotate(-24 32 32)" fill="#D6A97A" />
        <path d="M25 18 C31 28 33 36 39 46" fill="none" stroke="#3B2314" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (q.includes("wheat") || q.includes("blé") || q.includes("ble")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#A16207" />
        <path d="M32 15 V49 M32 22 L23 17 M32 22 L41 17 M32 30 L22 25 M32 30 L42 25 M32 38 L23 33 M32 38 L41 33" stroke="#FEF08A" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    );
  }

  // 4. GLOBAL STOCK INDICES — Official Country Flag + Index Emblem
  if (q.includes("nas100") || q.includes("nasdaq") || q.includes("us100")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="29" cy="30" r="24" fill="#0090BA" />
        <text x="29" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">
          NDX
        </text>
        <circle cx="48" cy="46" r="13" fill="#080D18" />
        <FlagCircle code="US" cx={48} cy={46} r={11.5} clipId={`ndx-${uid}`} />
      </svg>
    );
  }

  if (q.includes("spx") || q.includes("s&p") || q.includes("sp500") || q.includes("us500")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="29" cy="30" r="24" fill="#D6002A" />
        <text x="29" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="900">
          500
        </text>
        <circle cx="48" cy="46" r="13" fill="#080D18" />
        <FlagCircle code="US" cx={48} cy={46} r={11.5} clipId={`spx-${uid}`} />
      </svg>
    );
  }

  if (q.includes("us30") || q.includes("dow jones")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="29" cy="30" r="24" fill="#0A2540" stroke="#38BDF8" strokeWidth="2" />
        <text x="29" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900">
          30
        </text>
        <circle cx="48" cy="46" r="13" fill="#080D18" />
        <FlagCircle code="US" cx={48} cy={46} r={11.5} clipId={`dji-${uid}`} />
      </svg>
    );
  }

  if (q.includes("us2000") || q.includes("russell")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="29" cy="30" r="24" fill="#1E293B" stroke="#60A5FA" strokeWidth="2" />
        <text x="29" y="35.5" textAnchor="middle" fill="#FFFFFF" fontSize="14.5" fontWeight="900">
          R2K
        </text>
        <circle cx="48" cy="46" r="13" fill="#080D18" />
        <FlagCircle code="US" cx={48} cy={46} r={11.5} clipId={`rut-${uid}`} />
      </svg>
    );
  }

  if (q.includes("cac")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <FlagCircle code="FR" cx={28} cy={29} r={22} clipId={`cac-${uid}`} />
        <circle cx="47" cy="45" r="14" fill="#0B101A" stroke="#2563EB" strokeWidth="2.2" />
        <text x="47" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontWeight="900">
          40
        </text>
      </svg>
    );
  }

  if (q.includes("dax") || q.includes("ger40")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <FlagCircle code="DE" cx={28} cy={29} r={22} clipId={`dax-${uid}`} />
        <circle cx="47" cy="45" r="14" fill="#0B101A" stroke="#FACC15" strokeWidth="2.2" />
        <text x="47" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontWeight="900">
          40
        </text>
      </svg>
    );
  }

  if (q.includes("uk100") || q.includes("ftse")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <FlagCircle code="GB" cx={28} cy={29} r={22} clipId={`uk-${uid}`} />
        <circle cx="47" cy="45" r="14" fill="#0B101A" stroke="#EF4444" strokeWidth="2.2" />
        <text x="47" y="49.5" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">
          100
        </text>
      </svg>
    );
  }

  if (q.includes("jp225") || q.includes("nikkei")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <FlagCircle code="JP" cx={28} cy={29} r={22} clipId={`jp-${uid}`} />
        <circle cx="47" cy="45" r="14" fill="#0B101A" stroke="#BC002D" strokeWidth="2.2" />
        <text x="47" y="49.5" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">
          225
        </text>
      </svg>
    );
  }

  if (q.includes("hang seng") || cleanSym === "HSI") {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <FlagCircle code="HK" cx={28} cy={29} r={22} clipId={`hk-${uid}`} />
        <circle cx="47" cy="45" r="14" fill="#0B101A" stroke="#DE2910" strokeWidth="2.2" />
        <text x="47" y="49.5" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">
          HSI
        </text>
      </svg>
    );
  }

  // 5. MAJOR US & EUROPEAN STOCKS — Official Recognizable Corporate Brand Logos
  if (q.includes("nvda") || q.includes("nvidia")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#76B900" />
        <path
          d="M15 33 C20 22 33 17 48 25 C43 24 34 25 27 31 C22 35 23 41 31 42 C38 43 44 38 47 33 C42 43 30 48 19 41 C15 38 14 35 15 33 Z"
          fill="#FFFFFF"
        />
        <circle cx="33" cy="33" r="4.2" fill="#76B900" />
      </svg>
    );
  }

  if (q.includes("aapl") || q.includes("apple")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#181C24" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <path
          d="M38.2 15.5 c1.1-1.3 1.8-3.1 1.6-4.9 -1.6.1-3.6 1.1-4.7 2.4 -1 1.2-1.9 3-1.6 4.8 1.8.1 3.6-.9 4.7-2.3z M45.6 34.4 c-.1-4.1 3.3-6.1 3.5-6.2 -1.9-2.8-4.9-3.2-5.9-3.2 -2.5-.3-4.9 1.5-6.2 1.5 -1.3 0-3.3-1.4-5.4-1.4 -2.8 0-5.4 1.6-6.8 4.1 -2.9 5-.7 12.5 2.1 16.6 1.4 2 3 4.3 5.2 4.2 2.1-.1 2.9-1.3 5.4-1.3 2.5 0 3.2 1.3 5.4 1.3 2.2 0 3.7-2 5.1-4 1.6-2.3 2.3-4.6 2.3-4.7 -.1-.1-4.6-1.8-4.7-6.9z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (q.includes("tsla") || q.includes("tesla")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#E31937" />
        <path
          d="M15 21.5 C23 18 41 18 49 21.5 L47.2 24.5 C40.5 22 23.5 22 16.8 24.5 Z"
          fill="#FFFFFF"
        />
        <path
          d="M19 25.5 C24 23.8 27.5 24 29.8 26.5 L32 29.2 L34.2 26.5 C36.5 24 40 23.8 45 25.5 C42.5 27.2 38.5 27.5 35.5 28 L32 49 L28.5 28 C25.5 27.5 21.5 27.2 19 25.5 Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (q.includes("msft") || q.includes("microsoft")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#131926" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
        <rect x="17" y="17" width="13.5" height="13.5" rx="1.2" fill="#F25022" />
        <rect x="33.5" y="17" width="13.5" height="13.5" rx="1.2" fill="#7FBA00" />
        <rect x="17" y="33.5" width="13.5" height="13.5" rx="1.2" fill="#00A4EF" />
        <rect x="33.5" y="33.5" width="13.5" height="13.5" rx="1.2" fill="#FFB900" />
      </svg>
    );
  }

  if (q.includes("amzn") || q.includes("amazon")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#131921" stroke="rgba(255,153,0,0.45)" strokeWidth="1.8" />
        <text
          x="32"
          y="36"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="26"
          fontWeight="800"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          a
        </text>
        <path
          d="M17 42.5 C25 48.5 39 48.5 46.5 42.5"
          fill="none"
          stroke="#FF9900"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path d="M43 40.5 L48 41.5 L46 46.5" fill="none" stroke="#FF9900" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (q.includes("meta")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#0668E1" />
        <path
          d="M15 37 C15 26 21 21 25.5 21 C29.5 21 31.5 26.5 32 29 C32.5 26.5 34.5 21 38.5 21 C43 21 49 26 49 37 C49 41.5 46.5 44 43.2 44 C39.5 44 37.2 40.5 32 32.5 C26.8 40.5 24.5 44 20.8 44 C17.5 44 15 41.5 15 37 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (q.includes("googl") || q.includes("alphabet") || q.includes("google")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#FFFFFF" />
        <path d="M47 32.5 c0-1.1-.1-2.2-.3-3.2 H32 v6.2 h8.5 c-.4 2-1.5 3.7-3.2 4.8 v4 h5.2 c3-2.8 4.5-6.9 4.5-11.8z" fill="#4285F4" />
        <path d="M32 48 c4.3 0 7.9-1.4 10.5-3.8 l-5.2-4 c-1.4 1-3.3 1.6-5.3 1.6 -4.1 0-7.5-2.8-8.8-6.5 h-5.3 v4.1 C20.5 44.6 25.8 48 32 48z" fill="#34A853" />
        <path d="M23.2 35.3 c-.3-1-.5-2.1-.5-3.3 s.2-2.3.5-3.3 v-4.1 h-5.3 C16.8 26.8 16 29.3 16 32 s.8 5.2 1.9 7.4 l5.3-4.1z" fill="#FBBC05" />
        <path d="M32 22.2 c2.3 0 4.4.8 6.1 2.4 l4.5-4.5 C39.9 17.6 36.3 16 32 16 c-6.2 0-11.5 3.4-14.1 8.6 l5.3 4.1 c1.3-3.7 4.7-6.5 8.8-6.5z" fill="#EA4335" />
      </svg>
    );
  }

  if (q.includes("lvmh")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#0B0F1A" stroke="#D4AF37" strokeWidth="2.2" />
        <text
          x="32"
          y="37"
          textAnchor="middle"
          fill="#F8FAFC"
          fontSize="14.5"
          fontWeight="700"
          letterSpacing="1.2"
          fontFamily="Georgia, serif"
        >
          LVMH
        </text>
      </svg>
    );
  }

  if (q.includes("tte") || q.includes("totalenergies")) {
    const gId = `tte-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <defs>
          <linearGradient id={gId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ED1C24" />
            <stop offset="35%" stopColor="#FF8200" />
            <stop offset="70%" stopColor="#00A950" />
            <stop offset="100%" stopColor="#0072CE" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="#FFFFFF" />
        <path
          d="M21 20 H43 M32 20 V36 C32 43 43 44 43 35 C43 29 36 28 31 32 C26 36 21 38 21 43"
          fill="none"
          stroke={`url(#${gId})`}
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (q.includes("airbus") || cleanSym === "AIR") {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#00205B" stroke="#3B82F6" strokeWidth="1.5" />
        <path d="M16 41 L32 17 L48 41 H40 L32 28 L24 41 Z" fill="#FFFFFF" />
        <rect x="25" y="36" width="14" height="3.5" fill="#60A5FA" />
      </svg>
    );
  }

  if (cleanSym === "AMD" || /\bamd\b/.test(q)) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#0F172A" stroke="#22C55E" strokeWidth="2" />
        <path d="M20 20 H44 V44 L36 36 V28 H28 Z" fill="#FFFFFF" />
        <path d="M20 44 L28 36 V29 L20 37 Z" fill="#22C55E" />
      </svg>
    );
  }

  if (q.includes("nflx") || q.includes("netflix")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#141414" stroke="#E50914" strokeWidth="2" />
        <path d="M22 46 V18 H28 L36 37 V18 H42 V46 H36 L28 27 V46 Z" fill="#E50914" />
      </svg>
    );
  }

  if (q.includes("bnp")) {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#00915A" />
        <text x="32" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">
          BNP
        </text>
      </svg>
    );
  }

  // Smart fallback monogram emblem for any custom searched ticker worldwide
  const shortTag = cleanSym.replace(/[^A-Z0-9]/g, "").slice(0, 4) || "MKT";
  return (
    <svg viewBox="0 0 64 64" className={`${sizeCls} shrink-0 ${className}`} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#111C33" stroke="#2563EB" strokeWidth="2" />
      <text
        x="32"
        y="37.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize={shortTag.length >= 4 ? "14" : "17"}
        fontWeight="800"
        fontFamily="ui-monospace, monospace"
      >
        {shortTag}
      </text>
    </svg>
  );
}

interface MarketLogoBannerProps {
  symbol: string;
  name: string;
  categoryLabel?: string;
  subtitle?: string;
  compact?: boolean;
}

export function MarketLogoBanner({
  symbol,
  name,
  categoryLabel,
  subtitle,
  compact = false,
}: MarketLogoBannerProps) {
  const accent = getMarketAccentColor(symbol, name);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#080D18] flex flex-col justify-between ${
        compact ? "p-4 min-h-[124px]" : "p-5 min-h-[156px]"
      }`}
    >
      {/* Subtle brand-tinted ambient backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle at 22% 35%, ${accent}, transparent 68%)`,
        }}
      />
      <div className="pointer-events-none absolute inset-0 border-b border-white/8" />

      <div className="relative flex items-center justify-between gap-3">
        <div className="p-2 rounded-2xl bg-[#05070B]/85 border border-white/10 shadow-lg">
          <MarketLogo symbol={symbol} name={name} size={compact ? "md" : "lg"} />
        </div>
        {categoryLabel && (
          <span className="text-[11px] font-medium text-slate-300">
            {categoryLabel}
          </span>
        )}
      </div>

      <div className="relative mt-4 flex items-baseline justify-between gap-2">
        <span className="font-mono text-sm font-bold text-white tracking-tight">
          {symbol}
        </span>
        {subtitle && (
          <span className="text-[11px] text-slate-400 truncate max-w-[65%]">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
