import { useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Eye,
  Minus,
  ShieldCheck,
  Target,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type {
  MarketBeginnerForecast,
  MarketBias,
  MarketOverview,
} from "../types/market";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MarketBeginnerForecastCardProps {
  market: MarketOverview;
  forecast: MarketBeginnerForecast;
}

function DirectionLabel({ bias }: { bias: MarketBias }) {
  if (bias === "haussier") {
    return (
      <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
        <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Tendance plutôt haussière</span>
      </span>
    );
  }
  if (bias === "baissier") {
    return (
      <span className="inline-flex items-center gap-1.5 text-red-400 font-semibold">
        <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Tendance plutôt baissière</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[#60A5FA] font-semibold">
      <Minus className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Marché en équilibre (neutre)</span>
    </span>
  );
}

export function MarketBeginnerForecastCard({
  market,
  forecast,
}: MarketBeginnerForecastCardProps) {
  const [selectedHorizonIdx, setSelectedHorizonIdx] = useState(0);
  const activeHorizon =
    forecast.horizons[selectedHorizonIdx] ?? forecast.horizons[0];

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE_SMOOTH }}
      aria-label={`Prévisions détaillées pour débutants sur ${market.name}`}
      className="bg-[#0B101A] border border-white/10 rounded-xl p-6 sm:p-8 space-y-8"
    >
      {/* 1. Header & Plain-Language Verdict */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-6 border-b border-white/10">
        <div className="max-w-3xl space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#60A5FA]">
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Prévisions détaillées · Expliquées simplement pour débutant (
              {market.symbol})
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug tracking-tight [text-wrap:balance]">
            {forecast.headlineVerdict}
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
            {forecast.plainSummary}
          </p>
        </div>

        <div className="lg:w-72 shrink-0 bg-[#05070B] border border-white/10 rounded-xl p-4 space-y-2">
          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
            Météo actuelle du marché
          </p>
          <div className="text-sm">
            <DirectionLabel bias={market.bias} />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed pt-1 border-t border-white/8">
            Cours de référence :{" "}
            <span className="font-mono text-white font-semibold">
              {market.indicativePrice}
            </span>{" "}
            · Mouvements{" "}
            <span className="text-slate-200 font-medium">
              {market.volatility === "élevée"
                ? "rapides (prudence)"
                : market.volatility === "faible"
                  ? "calmes"
                  : "modérés"}
            </span>
          </p>
        </div>
      </div>

      {/* 2. Three Plain-Language Price Zones on the Chart */}
      <div className="space-y-3">
        <div>
          <h3 className="font-display text-sm sm:text-base font-bold text-white">
            Les 3 repères simples à repérer sur le graphique
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Imaginez le prix comme une balle qui évolue entre un plancher et un
            plafond.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#05070B] border border-emerald-500/25 rounded-xl p-4 space-y-1.5">
            <p className="text-xs font-semibold text-emerald-400">
              Plancher (Support)
            </p>
            <p className="font-mono tabular-nums text-lg font-bold text-white">
              {forecast.keyLevelsExplained.floorPrice}
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {forecast.keyLevelsExplained.floorNote}
            </p>
          </div>

          <div className="bg-[#05070B] border border-[#2563EB]/35 rounded-xl p-4 space-y-1.5">
            <p className="text-xs font-semibold text-[#60A5FA]">
              Zone d'équilibre (Pivot)
            </p>
            <p className="font-mono tabular-nums text-lg font-bold text-white">
              {forecast.keyLevelsExplained.pivotPrice}
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {forecast.keyLevelsExplained.pivotNote}
            </p>
          </div>

          <div className="bg-[#05070B] border border-amber-400/25 rounded-xl p-4 space-y-1.5">
            <p className="text-xs font-semibold text-amber-300">
              Plafond (Résistance)
            </p>
            <p className="font-mono tabular-nums text-lg font-bold text-white">
              {forecast.keyLevelsExplained.ceilingPrice}
            </p>
            <p className="text-xs text-slate-300 leading-relaxed">
              {forecast.keyLevelsExplained.ceilingNote}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Horizon-by-Horizon Detailed Forecast Tabs */}
      {forecast.horizons.length > 0 && activeHorizon && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm sm:text-base font-bold text-white">
                Prévisions par horizon de temps
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Choisissez votre durée pour voir la trajectoire estimée et le
                signal à suivre.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Choisir l'horizon de prévision"
              className="inline-flex items-center gap-1 p-1 bg-[#05070B] border border-white/10 rounded-lg max-w-full overflow-x-auto self-start md:self-auto"
            >
              {forecast.horizons.map((h, idx) => (
                <button
                  key={h.horizon}
                  type="button"
                  role="tab"
                  aria-selected={selectedHorizonIdx === idx}
                  onClick={() => setSelectedHorizonIdx(idx)}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedHorizonIdx === idx
                      ? "bg-[#2563EB] text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {h.horizon === "court-terme"
                    ? "Court terme (1–7j)"
                    : h.horizon === "moyen-terme"
                      ? "Moyen terme (1–4 sem.)"
                      : "Long terme (1–3 mois)"}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeHorizon.horizon}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE_SMOOTH }}
              className="bg-[#05070B] border border-white/10 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/8">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-400">
                    {activeHorizon.label}
                  </p>
                  <div className="text-sm">
                    <DirectionLabel bias={activeHorizon.direction} />
                  </div>
                </div>

                <div className="sm:text-right">
                  <p className="text-[11px] text-slate-400">
                    Fourchette de prix estimée
                  </p>
                  <p className="font-mono tabular-nums text-base sm:text-lg font-bold text-white mt-0.5">
                    {activeHorizon.targetRange}
                  </p>
                  <p className="text-[11px] text-[#60A5FA] mt-0.5">
                    Fiabilité estimée : {activeHorizon.confidence}
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-200 leading-relaxed">
                {activeHorizon.simpleExplanation}
              </p>

              <div className="flex items-start gap-2.5 pt-2 text-xs sm:text-sm text-slate-300 bg-[#0B101A] border border-white/8 rounded-lg p-3.5">
                <Eye
                  className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  <span className="font-semibold text-white">
                    Ce qu'il faut surveiller :{" "}
                  </span>
                  {activeHorizon.whatToWatch}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* 4. Two Concrete Scenarios: Up vs Down */}
      <div className="space-y-3">
        <h3 className="font-display text-sm sm:text-base font-bold text-white">
          Les 2 scénarios possibles expliqués clairement
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#05070B] border border-emerald-500/25 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-display text-sm sm:text-base font-bold text-emerald-400 flex items-center gap-2">
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{forecast.bullishScenario.title}</span>
              </h4>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-xs font-semibold text-white shrink-0">
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                {forecast.bullishScenario.target}
              </span>
            </div>
            <p className="text-xs text-slate-300 bg-emerald-500/5 border border-emerald-500/15 rounded-lg px-3 py-2 leading-relaxed">
              <span className="font-semibold text-emerald-300">
                Déclencheur :{" "}
              </span>
              {forecast.bullishScenario.trigger}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              {forecast.bullishScenario.explanation}
            </p>
          </div>

          <div className="bg-[#05070B] border border-red-500/25 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-display text-sm sm:text-base font-bold text-red-400 flex items-center gap-2">
                <ArrowDownRight
                  className="w-4 h-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{forecast.bearishScenario.title}</span>
              </h4>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-xs font-semibold text-white shrink-0">
                <Target className="w-3.5 h-3.5 text-red-400" />
                {forecast.bearishScenario.target}
              </span>
            </div>
            <p className="text-xs text-slate-300 bg-red-500/5 border border-red-500/15 rounded-lg px-3 py-2 leading-relaxed">
              <span className="font-semibold text-red-300">
                Signal d'alerte :{" "}
              </span>
              {forecast.bearishScenario.trigger}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              {forecast.bearishScenario.explanation}
            </p>
          </div>
        </div>
      </div>

      {/* 5. Beginner Action Plan + Mistakes to Avoid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-white/10">
        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-display text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <ShieldCheck
              className="w-4 h-4 text-[#60A5FA] shrink-0"
              aria-hidden="true"
            />
            <span>4 réflexes simples pour débuter sur {market.symbol}</span>
          </h3>
          <ol className="space-y-2.5">
            {forecast.beginnerActionPlan.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm text-slate-200 leading-relaxed"
              >
                <span className="font-mono text-xs font-semibold text-[#60A5FA] mt-0.5 shrink-0">
                  0{idx + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-5 bg-[#05070B] border border-white/10 rounded-xl p-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
            <AlertTriangle
              className="w-4 h-4 text-amber-400 shrink-0"
              aria-hidden="true"
            />
            <span>Erreurs fréquentes à éviter</span>
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-300 leading-relaxed">
            {forecast.beginnerMistakes.map((mistake, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-slate-500 mt-0.5">—</span>
                <span>{mistake}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 6. Mini-Glossary for Beginners */}
      {forecast.simpleGlossary.length > 0 && (
        <div className="pt-5 border-t border-white/10 space-y-3">
          <h3 className="font-display text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-2">
            <BookOpen
              className="w-4 h-4 text-[#60A5FA] shrink-0"
              aria-hidden="true"
            />
            <span>Mini-lexique pour tout comprendre</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {forecast.simpleGlossary.map((item, idx) => (
              <div
                key={idx}
                className="bg-[#05070B] border border-white/8 rounded-lg p-3.5 space-y-1"
              >
                <p className="text-xs font-semibold text-[#60A5FA]">
                  {item.term}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {item.meaning}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-500 leading-relaxed">
        Ces prévisions ont un objectif strictement éducatif pour aider les
        débutants à lire les scénarios de marché. Aucune prévision financière
        n'est garantie ; n'investissez que ce que vous acceptez de risquer.
      </p>
    </motion.section>
  );
}
