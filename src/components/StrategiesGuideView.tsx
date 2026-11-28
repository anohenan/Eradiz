import { useState } from "react";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { STRATEGY_PLAYBOOKS } from "../data/marketsCatalog";
import type { StrategyLevel } from "../types/market";
import { AdSenseUnit } from "./AdSenseUnit";
import { MarketLogoBanner } from "./MarketLogo";

interface StrategiesGuideViewProps {
  preferredLevel: StrategyLevel;
  onSelectMarket: (query: string) => void;
}

type LevelFilter = "all" | StrategyLevel;

export function StrategiesGuideView({
  preferredLevel,
  onSelectMarket,
}: StrategiesGuideViewProps) {
  const [filter, setFilter] = useState<LevelFilter>(preferredLevel);

  const tabs: Array<{ id: LevelFilter; label: string }> = [
    { id: "all", label: "Tous les niveaux" },
    { id: "debutant", label: "Débutant" },
    { id: "intermediaire", label: "Intermédiaire" },
    { id: "avance", label: "Avancé / Pro" },
  ];

  const items =
    filter === "all"
      ? STRATEGY_PLAYBOOKS
      : STRATEGY_PLAYBOOKS.filter((p) => p.level === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#60A5FA] mb-2">
            Méthodologie &amp; Plans de Trading
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Stratégies à appliquer selon votre niveau
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
            Chaque actualité analysée sur Eradiz adapte ces cadres
            méthodologiques aux niveaux réels du jour. Utilisez ces plans de
            référence pour structurer votre gestion du risque sur l'Or, le Forex
            et les Cryptomonnaies.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filtrer par niveau d'expérience"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#0B101A] border border-white/10 rounded-lg self-start md:self-auto"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {items.map((playbook) => {
          const symMatch = playbook.marketFocus.match(/\(([^)]+)\)/);
          const displaySymbol =
            symMatch?.[1]?.split("&")[0]?.split("/")[0]?.trim() === "BTC"
              ? "BTC/USD"
              : symMatch?.[1]?.split("&")[0]?.trim() || playbook.marketFocus;

          return (
            <article
              key={playbook.id}
              className="bg-[#0B101A] border border-white/10 rounded-xl overflow-hidden flex flex-col"
            >
              <MarketLogoBanner
                symbol={displaySymbol}
                name={playbook.marketFocus}
                categoryLabel={playbook.levelTitle}
                subtitle={playbook.marketFocus}
                compact
              />

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>Horizon : {playbook.horizon}</span>
                  <span aria-hidden="true">·</span>
                  <span>{playbook.riskRule}</span>
                </div>

                <h2 className="font-display text-xl font-bold text-white mt-2.5">
                  {playbook.title}
                </h2>

                <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
                  {playbook.summary}
                </p>

                <div className="mt-5 pt-4 border-t border-white/8 space-y-2.5">
                  <p className="text-xs font-semibold text-white">
                    Règles d'application
                  </p>
                  <ol className="space-y-2">
                    {playbook.setupRules.map((rule, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed"
                      >
                        <span className="font-mono text-xs text-[#60A5FA] mt-0.5 shrink-0">
                          0{idx + 1}.
                        </span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-5 pt-4 border-t border-white/8">
                  <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5 mb-2">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Points de vigilance</span>
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-400 leading-relaxed">
                    {playbook.avoidList.map((item, idx) => (
                      <li key={idx}>— {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-white/8 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => onSelectMarket(playbook.marketQuery)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>Voir l'actualité en direct ({playbook.marketFocus})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Single Clean End-of-Guide AdSense Placement */}
      <AdSenseUnit placement="strategies-bottom" className="mt-12" />
    </div>
  );
}
