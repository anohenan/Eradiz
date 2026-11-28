import type { TradingStrategyPlan } from "../types/market";

interface StrategyVisualDiagramProps {
  strategy: TradingStrategyPlan;
}

export function StrategyVisualDiagram({ strategy }: StrategyVisualDiagramProps) {
  const isShort =
    strategy.direction.toLowerCase().includes("vente") ||
    strategy.direction.toLowerCase().includes("short");

  return (
    <div className="bg-[#05070B] border border-white/10 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-xs font-medium text-slate-400">
          Schéma visuel du plan ({strategy.levelLabel})
        </span>
        <span className="font-mono tabular-nums text-xs font-semibold text-[#60A5FA]">
          Ratio R/R : {strategy.riskRewardRatio}
        </span>
      </div>

      {/* Horizontal Visual Execution Ladder */}
      <svg
        viewBox="0 0 680 116"
        className="w-full h-auto select-none"
        role="img"
        aria-label={`Schéma visuel d'exécution Stop-Loss, Entrée, TP1 et TP2 pour ${strategy.levelLabel}`}
      >
        {/* Stop-Loss Zone */}
        <rect
          x="12"
          y="34"
          width="148"
          height="28"
          rx="6"
          fill="rgba(239,68,68,0.14)"
          stroke="rgba(239,68,68,0.45)"
          strokeWidth="1"
        />
        <text
          x="86"
          y="52"
          textAnchor="middle"
          fill="#FCA5A5"
          fontSize="11"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Stop-Loss (Risque)
        </text>

        {/* Entry Zone */}
        <rect
          x="176"
          y="30"
          width="156"
          height="36"
          rx="6"
          fill="rgba(37,99,235,0.22)"
          stroke="#3B82F6"
          strokeWidth="1.5"
        />
        <text
          x="254"
          y="52"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="11.5"
          fontWeight="700"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          {isShort ? "Zone Vente (Entrée)" : "Zone Achat (Entrée)"}
        </text>

        {/* TP1 Zone */}
        <rect
          x="348"
          y="34"
          width="150"
          height="28"
          rx="6"
          fill="rgba(16,185,129,0.12)"
          stroke="rgba(16,185,129,0.4)"
          strokeWidth="1"
        />
        <text
          x="423"
          y="52"
          textAnchor="middle"
          fill="#6EE7B7"
          fontSize="11"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Objectif 1 (TP1)
        </text>

        {/* TP2 Zone */}
        <rect
          x="514"
          y="34"
          width="154"
          height="28"
          rx="6"
          fill="rgba(16,185,129,0.2)"
          stroke="rgba(16,185,129,0.55)"
          strokeWidth="1"
        />
        <text
          x="591"
          y="52"
          textAnchor="middle"
          fill="#A7F3D0"
          fontSize="11"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Objectif 2 (TP2)
        </text>

        {/* Flow Arrows */}
        <path
          d="M160 48 H174 M332 48 H346 M498 48 H512"
          stroke="#64748B"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Price Labels Below */}
        <text
          x="86"
          y="88"
          textAnchor="middle"
          fill="#94A3B8"
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
        >
          {strategy.stopLoss.slice(0, 22)}
        </text>
        <text
          x="254"
          y="88"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="10.5"
          fontWeight="600"
          fontFamily="JetBrains Mono, monospace"
        >
          {strategy.entryZone.slice(0, 22)}
        </text>
        <text
          x="423"
          y="88"
          textAnchor="middle"
          fill="#CBD5E1"
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
        >
          {strategy.takeProfit1.slice(0, 22)}
        </text>
        <text
          x="591"
          y="88"
          textAnchor="middle"
          fill="#CBD5E1"
          fontSize="10.5"
          fontFamily="JetBrains Mono, monospace"
        >
          {strategy.takeProfit2.slice(0, 22)}
        </text>
      </svg>
    </div>
  );
}
