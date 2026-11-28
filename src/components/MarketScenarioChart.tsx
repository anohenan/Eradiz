import { useMemo, useState } from "react";
import type { EditorialDossier } from "../types/market";

interface MarketScenarioChartProps {
  symbol: string;
  chartData: EditorialDossier["chartData"];
}

function formatPrice(val: number): string {
  if (!Number.isFinite(val)) return "—";
  if (val >= 1000) {
    return val.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
  }
  if (val >= 10) {
    return val.toLocaleString("fr-FR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return val.toLocaleString("fr-FR", {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });
}

export function MarketScenarioChart({
  symbol,
  chartData,
}: MarketScenarioChartProps) {
  const [scenario, setScenario] = useState<"primary" | "alternative">("primary");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const width = 760;
  const height = 310;
  const padLeft = 24;
  const padRight = 98;
  const padTop = 26;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const {
    minVal,
    maxVal,
    historicalPath,
    projectedPath,
    areaPath,
    coords,
    yFor,
  } = useMemo(() => {
    const pts = chartData.points.length > 0 ? chartData.points : [];
    const allPrices: number[] = [
      chartData.support2,
      chartData.support1,
      chartData.pivot,
      chartData.resistance1,
      chartData.resistance2,
      chartData.currentPrice,
    ];
    for (const p of pts) {
      allPrices.push(p.price);
      if (p.altPrice !== undefined) allPrices.push(p.altPrice);
    }

    const rawMin = Math.min(...allPrices);
    const rawMax = Math.max(...allPrices);
    const spread = Math.max(rawMax - rawMin, rawMax * 0.01, 0.0001);
    const minV = rawMin - spread * 0.1;
    const maxV = rawMax + spread * 0.1;

    const getY = (val: number) =>
      padTop + ((maxV - val) / (maxV - minV)) * plotH;

    const getX = (idx: number) =>
      pts.length <= 1 ? padLeft : padLeft + (idx / (pts.length - 1)) * plotW;

    const mapped = pts.map((pt, idx) => {
      const value =
        pt.projected && scenario === "alternative" && pt.altPrice !== undefined
          ? pt.altPrice
          : pt.price;
      return {
        x: getX(idx),
        y: getY(value),
        value,
        label: pt.label,
        projected: Boolean(pt.projected),
      };
    });

    const histCoords = mapped.filter((c) => !c.projected);
    const projCoords = mapped.filter((c) => c.projected);

    const histD = histCoords
      .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(" ");

    const lastHist = histCoords[histCoords.length - 1];
    const projLineCoords = lastHist ? [lastHist, ...projCoords] : projCoords;
    const projD = projLineCoords
      .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(" ");

    const baselineY = padTop + plotH;
    const areaD =
      histCoords.length >= 2
        ? `${histD} L ${histCoords[histCoords.length - 1].x.toFixed(1)} ${baselineY} L ${histCoords[0].x.toFixed(1)} ${baselineY} Z`
        : "";

    return {
      minVal: minV,
      maxVal: maxV,
      historicalPath: histD,
      projectedPath: projD,
      areaPath: areaD,
      coords: mapped,
      yFor: getY,
    };
  }, [chartData, scenario, plotH, plotW]);

  const keyLevels = [
    { label: "R2", value: chartData.resistance2, color: "#94A3B8" },
    { label: "R1", value: chartData.resistance1, color: "#60A5FA" },
    { label: "Pivot", value: chartData.pivot, color: "#FFFFFF" },
    { label: "S1", value: chartData.support1, color: "#60A5FA" },
    { label: "S2", value: chartData.support2, color: "#94A3B8" },
  ];

  const hovered =
    activeIndex !== null && coords[activeIndex] ? coords[activeIndex] : null;

  return (
    <section
      aria-label={`Graphique des niveaux techniques pour ${symbol}`}
      className="bg-[#0B101A] border border-white/10 rounded-xl p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div>
          <p className="text-xs font-medium text-[#60A5FA] mb-1">
            Visualisation technique · {chartData.timeframeLabel}
          </p>
          <h3 className="font-display text-lg font-bold text-white">
            Structure de prix et niveaux clés ({symbol})
          </h3>
        </div>

        {/* Interactive Scenario Switcher */}
        <div className="inline-flex items-center gap-1 p-1 bg-[#05070B] border border-white/10 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setScenario("primary")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              scenario === "primary"
                ? "bg-[#2563EB] text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Scénario principal
          </button>
          <button
            type="button"
            onClick={() => setScenario("alternative")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              scenario === "alternative"
                ? "bg-white text-[#05070B]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Scénario alternatif
          </button>
        </div>
      </div>

      {/* Interactive SVG Canvas */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[520px] select-none"
          role="img"
          aria-label={`Graphique technique ${symbol} avec supports S1 S2 et résistances R1 R2`}
          onMouseLeave={() => setActiveIndex(null)}
        >
          <defs>
            <linearGradient id="eradizBlueArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Reference Levels S2, S1, Pivot, R1, R2 */}
          {keyLevels.map((lvl) => {
            const y = yFor(lvl.value);
            if (y < padTop - 8 || y > padTop + plotH + 8) return null;
            return (
              <g key={lvl.label}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={padLeft + plotW}
                  y2={y}
                  stroke={
                    lvl.label === "Pivot"
                      ? "rgba(255,255,255,0.22)"
                      : "rgba(148,163,184,0.18)"
                  }
                  strokeWidth={lvl.label === "Pivot" ? 1.2 : 1}
                  strokeDasharray={lvl.label === "Pivot" ? "4 4" : "2 4"}
                />
                <text
                  x={padLeft + plotW + 10}
                  y={y + 4}
                  fill={lvl.color}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {lvl.label} {formatPrice(lvl.value)}
                </text>
              </g>
            );
          })}

          {/* Subtle Area Fill under historical line */}
          {areaPath && <path d={areaPath} fill="url(#eradizBlueArea)" />}

          {/* Historical Solid Curve */}
          {historicalPath && (
            <path
              d={historicalPath}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Projected Dashed Curve */}
          {projectedPath && (
            <path
              d={projectedPath}
              fill="none"
              stroke={scenario === "primary" ? "#3B82F6" : "#F87171"}
              strokeWidth="2.5"
              strokeDasharray="6 5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Hover Vertical Crosshair */}
          {hovered && (
            <line
              x1={hovered.x}
              y1={padTop}
              x2={hovered.x}
              y2={padTop + plotH}
              stroke="rgba(96,165,250,0.45)"
              strokeWidth="1"
            />
          )}

          {/* Data Points & X-Axis Labels */}
          {coords.map((pt, idx) => {
            const isSelected = activeIndex === idx;
            const dotFill = pt.projected
              ? scenario === "primary"
                ? "#3B82F6"
                : "#F87171"
              : "#FFFFFF";

            return (
              <g key={`${pt.label}-${idx}`}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 5.5 : 3.5}
                  fill={dotFill}
                  stroke="#05070B"
                  strokeWidth="2"
                />
                <text
                  x={pt.x}
                  y={height - 12}
                  textAnchor="middle"
                  fill={pt.projected ? "#60A5FA" : "#94A3B8"}
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {pt.label}
                </text>
                {/* Invisible wider hit zone for easy touch/mouse hover */}
                <rect
                  x={pt.x - 24}
                  y={padTop}
                  width={48}
                  height={plotH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                />
              </g>
            );
          })}

          {/* Active Tooltip Overlay */}
          {hovered && (
            <g
              transform={`translate(${Math.min(
                Math.max(hovered.x - 70, padLeft),
                padLeft + plotW - 140
              )}, ${Math.max(hovered.y - 48, 8)})`}
            >
              <rect
                width="140"
                height="36"
                rx="6"
                fill="#05070B"
                stroke="#2563EB"
                strokeWidth="1"
              />
              <text
                x="10"
                y="15"
                fill="#94A3B8"
                fontSize="10"
                fontFamily="DM Sans, sans-serif"
              >
                {hovered.label}
                {hovered.projected ? " (projection)" : ""}
              </text>
              <text
                x="10"
                y="29"
                fill="#FFFFFF"
                fontSize="12"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                {formatPrice(hovered.value)} {chartData.unit}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Levels Summary Grid + Scenario Note */}
      <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Support S2", val: chartData.support2 },
          { label: "Support S1", val: chartData.support1 },
          { label: "Pivot clé", val: chartData.pivot },
          { label: "Résistance R1", val: chartData.resistance1 },
          { label: "Résistance R2", val: chartData.resistance2 },
        ].map((item) => (
          <div key={item.label} className="bg-[#05070B] border border-white/8 rounded-lg px-3 py-2.5">
            <p className="text-[11px] text-slate-400">{item.label}</p>
            <p className="font-mono tabular-nums text-sm font-semibold text-white mt-0.5">
              {formatPrice(item.val)}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-slate-300 leading-relaxed">
        <span className="font-semibold text-white">
          {scenario === "primary"
            ? "Lecture scénario principal : "
            : "Lecture scénario d'invalidation : "}
        </span>
        {scenario === "primary"
          ? chartData.primaryScenarioNote
          : chartData.alternativeScenarioNote}
        {minVal === maxVal ? "" : ""}
      </p>
    </section>
  );
}
