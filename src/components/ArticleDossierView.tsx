import { useEffect, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  ExternalLink,
  Home,
  Minus,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { CATEGORY_LABELS } from "../data/marketsCatalog";
import { getSavedArticleDocId } from "../services/userWorkspaceService";
import type {
  EditorialDossier,
  MarketNewsItem,
  SavedArticleRecord,
  StrategyLevel,
} from "../types/market";
import { AdSenseUnit } from "./AdSenseUnit";
import { ArticleDossierSkeleton } from "./LoadingSkeletons";
import { getMarketAccentColor, MarketLogo } from "./MarketLogo";
import { MarketScenarioChart } from "./MarketScenarioChart";
import { StrategyVisualDiagram } from "./StrategyVisualDiagram";
import { TradingViewChartWidget } from "./TradingViewChartWidget";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ArticleDossierViewProps {
  dossier: EditorialDossier | null;
  pendingNews: MarketNewsItem | null;
  marketLabel: string;
  loading: boolean;
  error: string | null;
  preferredLevel: StrategyLevel;
  onLevelChange: (level: StrategyLevel) => void;
  onBack: () => void;
  onGoHome: () => void;
  onRetry: () => void;
  savedArticles: SavedArticleRecord[];
  onToggleSave: (dossier: EditorialDossier) => void;
}

export function ArticleDossierView({
  dossier,
  pendingNews,
  marketLabel,
  loading,
  error,
  preferredLevel,
  onLevelChange,
  onBack,
  onGoHome,
  onRetry,
  savedArticles,
  onToggleSave,
}: ArticleDossierViewProps) {
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [chartTab, setChartTab] = useState<"tradingview" | "scenario">(
    "tradingview"
  );

  const isSaved = dossier
    ? savedArticles.some(
        (s) => s.id === getSavedArticleDocId(dossier.id || dossier.headline)
      )
    : false;

  // Smooth GPU-composited reading depth progress bar
  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [dossier?.id, loading]);

  const handleCopyBrief = async () => {
    if (!dossier) return;
    const activeStrat = dossier.strategies[preferredLevel];
    const summaryText = [
      `${dossier.headline} (${dossier.marketSymbol})`,
      dossier.standfirst,
      `Biais : ${dossier.bias.toUpperCase()} | Pivot : ${dossier.chartData.pivot} | S1 : ${dossier.chartData.support1} | R1 : ${dossier.chartData.resistance1}`,
      `Stratégie (${activeStrat.levelLabel}) : ${activeStrat.title} — Entrée : ${activeStrat.entryZone} | Stop-Loss : ${activeStrat.stopLoss} | TP1 : ${activeStrat.takeProfit1}`,
      "— Analysé sur Eradiz",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failure silently
    }
  };

  const barSymbol = loading
    ? marketLabel || undefined
    : dossier?.marketSymbol || marketLabel || undefined;
  const barTitle = loading
    ? pendingNews?.title
    : dossier?.headline || "Dossier introuvable";
  const showBarActions = Boolean(!loading && !error && dossier);

  const levelTabs: Array<{ id: StrategyLevel; label: string }> = [
    { id: "debutant", label: "Débutant" },
    { id: "intermediaire", label: "Intermédiaire" },
    { id: "avance", label: "Avancé / Pro" },
  ];

  const accent = dossier
    ? getMarketAccentColor(dossier.marketSymbol, dossier.marketName)
    : "#2563EB";
  const activeStrategy = dossier ? dossier.strategies[preferredLevel] : null;

  return (
    <div className="min-h-screen bg-[#05070B] text-white">
      {/* Persistent Minimal Full-Screen Reading Bar (<= 56px) */}
      <header className="sticky top-0 z-40 bg-[#05070B]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 py-2 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Retour</span>
          </button>

          <div className="min-w-0 flex-1 flex items-center justify-center gap-2 px-2">
            {barSymbol && (
              <MarketLogo
                symbol={barSymbol}
                name={dossier?.marketName || barSymbol}
                size="xs"
              />
            )}
            <p className="text-xs text-slate-300 truncate">
              {barSymbol && (
                <span className="font-mono font-semibold text-[#60A5FA] mr-2">
                  {barSymbol}
                </span>
              )}
              <span className="hidden sm:inline text-slate-400">
                {barTitle || "Dossier éditorial Eradiz"}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showBarActions && dossier ? (
              <>
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white bg-[#0B101A] border border-white/12 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  title="Copier la synthèse"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="hidden sm:inline">Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Copier</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSave(dossier)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    isSaved
                      ? "bg-[#2563EB]/20 border-[#2563EB]/60 text-[#60A5FA]"
                      : "bg-[#2563EB] hover:bg-[#1D4ED8] border-transparent text-white"
                  }`}
                >
                  {isSaved ? (
                    <>
                      <BookmarkCheck className="w-3.5 h-3.5" />
                      <span>Sauvegardé</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>Sauvegarder</span>
                    </>
                  )}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#0B101A] border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Accueil</span>
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Progress Line: indeterminate Cobalt sweep while loading, scroll depth when hydrated */}
        <div className="h-[2px] w-full bg-white/5 overflow-hidden">
          {loading ? (
            <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#3B82F6] to-transparent loading-bar-sweep" />
          ) : (
            <div
              className="h-full bg-[#2563EB] origin-left transition-transform duration-150 ease-out"
              style={{ transform: `scaleX(${readProgress})` }}
            />
          )}
        </div>
      </header>

      {/* Smooth Transition between Skeleton, Error, and Hydrated Dossier */}
      <AnimatePresence mode="wait">
        {loading && (
          <ArticleDossierSkeleton
            key="dossier-skeleton"
            marketLabel={marketLabel}
            pendingNews={pendingNews}
          />
        )}

        {!loading && (error || !dossier) && (
          <motion.div
            key="dossier-error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14"
          >
            <div className="bg-[#0B101A] border border-white/10 rounded-xl p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <h1 className="font-display text-lg font-bold text-white">
                    {error
                      ? "Impossible de rédiger ce dossier"
                      : "Ce dossier n'est plus en mémoire"}
                  </h1>
                  <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                    {error ||
                      "Sélectionnez une actualité depuis un marché ou ouvrez un dossier sauvegardé pour l'afficher en mode lecture."}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    {error && pendingNews && (
                      <button
                        type="button"
                        onClick={onRetry}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Relancer la rédaction</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onBack}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:text-white bg-[#05070B] border border-white/15 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Revenir aux actualités</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {!loading && !error && dossier && activeStrategy && (
          <motion.article
            key={`dossier-${dossier.id || dossier.headline}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.32, ease: EASE_SMOOTH }}
            className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24"
          >
            {/* Editorial Header */}
            <header className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-4">
                <span className="font-mono font-semibold text-[#60A5FA]">
                  {dossier.marketSymbol}
                </span>
                <span aria-hidden="true">·</span>
                <span>{CATEGORY_LABELS[dossier.marketCategory]}</span>
                <span aria-hidden="true">·</span>
                <span>{dossier.publishedLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{dossier.readTimeMinutes} min de lecture</span>
                <span aria-hidden="true">·</span>
                {dossier.bias === "haussier" ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    Haussier
                  </span>
                ) : dossier.bias === "baissier" ? (
                  <span className="inline-flex items-center gap-1 text-red-400 font-semibold">
                    <ArrowDownRight className="w-3.5 h-3.5" />
                    Baissier
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#60A5FA] font-semibold">
                    <Minus className="w-3.5 h-3.5" />
                    Neutre
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-white leading-[1.12] tracking-tight [text-wrap:balance]">
                {dossier.headline}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-[68ch]">
                {dossier.standfirst}
              </p>

              <p className="mt-4 pt-4 border-t border-white/10 text-xs text-slate-400">
                Consensus observé : {dossier.confidenceContext}
              </p>
            </header>

            {/* Official Market Emblem Identity Banner */}
            <section
              aria-label={`Identité du marché ${dossier.marketName}`}
              className="mt-9 relative overflow-hidden rounded-xl border border-white/10 bg-[#0B101A] p-6 sm:p-8"
            >
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  background: `radial-gradient(circle at 14% 50%, ${accent}, transparent 60%)`,
                }}
              />
              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="p-3 rounded-2xl bg-[#05070B]/90 border border-white/12 shadow-xl shrink-0">
                    <MarketLogo
                      symbol={dossier.marketSymbol}
                      name={dossier.marketName}
                      size="xl"
                    />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-bold text-[#60A5FA]">
                      {dossier.marketSymbol} ·{" "}
                      {CATEGORY_LABELS[dossier.marketCategory]}
                    </p>
                    <p className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                      {dossier.marketName}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 max-w-xl">
                      {dossier.visualCaptionPrimary}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Key Figures Strip with staggered reveal */}
            {dossier.keyFigures.length > 0 && (
              <section
                aria-label="Chiffres clés de l'analyse"
                className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {dossier.keyFigures.map((fig, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.26,
                      delay: Math.min(idx * 0.045, 0.18),
                      ease: EASE_SMOOTH,
                    }}
                    className="bg-[#0B101A] border border-white/10 rounded-xl p-4"
                  >
                    <p className="text-xs text-slate-400">{fig.label}</p>
                    <p className="font-mono tabular-nums text-xl font-bold text-white mt-1">
                      {fig.value}
                    </p>
                    {fig.context && (
                      <p className="text-xs text-slate-400 mt-1.5 leading-snug">
                        {fig.context}
                      </p>
                    )}
                  </motion.div>
                ))}
              </section>
            )}

            {/* Full Editorial Article Body */}
            <div className="mt-12 space-y-12">
              {dossier.sections.map((section, idx) => (
                <section key={idx} className="space-y-5">
                  <div className="max-w-[68ch] space-y-4">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight [text-wrap:balance]">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((p, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-[15px] sm:text-[16.5px] text-slate-200 leading-[1.78]"
                      >
                        {p}
                      </p>
                    ))}

                    {section.highlightMetric && (
                      <div className="mt-5 bg-[#0B101A] border border-white/10 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-medium text-[#60A5FA]">
                            {section.highlightMetric.label}
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            {section.highlightMetric.note}
                          </p>
                        </div>
                        <p className="font-mono tabular-nums text-xl font-bold text-white shrink-0">
                          {section.highlightMetric.value}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              ))}
            </div>

            {/* High-Viewability In-Article AdSense Placement */}
            <AdSenseUnit
              placement="article-mid"
              variant="in-article"
              className="mt-10"
            />

            {/* Interactive Technical Chart: Live TradingView + Eradiz Scenario Levels */}
            <div className="mt-14 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#60A5FA]">
                    Analyse graphique · {dossier.marketSymbol}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                    Graphique en direct &amp; niveaux clés
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label="Choisir le type de graphique"
                  className="inline-flex items-center gap-1 p-1 bg-[#0B101A] border border-white/10 rounded-lg self-start sm:self-auto"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={chartTab === "tradingview"}
                    onClick={() => setChartTab("tradingview")}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      chartTab === "tradingview"
                        ? "bg-[#2563EB] text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    TradingView (Direct)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={chartTab === "scenario"}
                    onClick={() => setChartTab("scenario")}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      chartTab === "scenario"
                        ? "bg-[#2563EB] text-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Scénarios S1 / R1
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {chartTab === "tradingview" ? (
                  <motion.div
                    key="chart-tradingview"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                    className="space-y-4"
                  >
                    <TradingViewChartWidget
                      symbol={dossier.marketSymbol}
                      marketName={dossier.marketName}
                      category={dossier.marketCategory}
                      compactHeader
                    />

                    {/* Compact Editorial Reference Levels Strip for plotting on TradingView */}
                    <div className="bg-[#0B101A] border border-white/10 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {[
                        { label: "Support S2", val: dossier.chartData.support2 },
                        { label: "Support S1", val: dossier.chartData.support1 },
                        { label: "Pivot clé", val: dossier.chartData.pivot },
                        {
                          label: "Résistance R1",
                          val: dossier.chartData.resistance1,
                        },
                        {
                          label: "Résistance R2",
                          val: dossier.chartData.resistance2,
                        },
                      ].map((lvl) => (
                        <div
                          key={lvl.label}
                          className="bg-[#05070B] border border-white/8 rounded-lg px-3 py-2.5"
                        >
                          <p className="text-[11px] text-slate-400">
                            {lvl.label}
                          </p>
                          <p className="font-mono tabular-nums text-sm font-semibold text-white mt-0.5">
                            {Number.isFinite(lvl.val)
                              ? lvl.val.toLocaleString("fr-FR", {
                                  maximumFractionDigits:
                                    lvl.val >= 100 ? 2 : 4,
                                })
                              : "—"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="chart-scenario"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                  >
                    <MarketScenarioChart
                      symbol={dossier.marketSymbol}
                      chartData={dossier.chartData}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 3-Tier Actionable Trading Strategies */}
            <section
              aria-label="Stratégies de trading à appliquer par niveau"
              className="mt-14 bg-[#0B101A] border border-white/10 rounded-xl p-5 sm:p-8"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-white/10">
                <div>
                  <p className="text-xs font-medium text-[#60A5FA] mb-1.5">
                    Plans d'exécution adaptés à votre expérience
                  </p>
                  <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                    Stratégies à appliquer sur {dossier.marketSymbol}
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label="Choisir votre niveau de trading"
                  className="inline-flex items-center gap-1 p-1 bg-[#05070B] border border-white/10 rounded-lg self-start md:self-auto"
                >
                  {levelTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={preferredLevel === tab.id}
                      onClick={() => onLevelChange(tab.id)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        preferredLevel === tab.id
                          ? "bg-[#2563EB] text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Strategy Content with fluid level transitions */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={preferredLevel}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                  className="mt-6 space-y-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="text-white font-semibold">
                        Profil {activeStrategy.levelLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Unité de temps : {activeStrategy.timeframe}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#60A5FA] font-medium">
                        {activeStrategy.direction}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white mt-2">
                      {activeStrategy.title}
                    </h3>
                    <p className="text-sm text-slate-300 mt-1.5 leading-relaxed max-w-[68ch]">
                      {activeStrategy.approach}
                    </p>
                  </div>

                  {/* Visual Risk / Entry / Target Schematic */}
                  <StrategyVisualDiagram strategy={activeStrategy} />

                  {/* Exact Levels Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="bg-[#05070B] border border-white/10 rounded-lg p-4">
                      <p className="text-[11px] text-slate-400">Zone d'entrée</p>
                      <p className="font-mono tabular-nums text-sm font-semibold text-white mt-1">
                        {activeStrategy.entryZone}
                      </p>
                    </div>
                    <div className="bg-[#05070B] border border-red-500/25 rounded-lg p-4">
                      <p className="text-[11px] text-red-300">
                        Stop-Loss (Invalidation)
                      </p>
                      <p className="font-mono tabular-nums text-sm font-semibold text-white mt-1">
                        {activeStrategy.stopLoss}
                      </p>
                    </div>
                    <div className="bg-[#05070B] border border-emerald-500/25 rounded-lg p-4">
                      <p className="text-[11px] text-emerald-300">
                        Objectifs TP1 / TP2
                      </p>
                      <p className="font-mono tabular-nums text-sm font-semibold text-white mt-1">
                        {activeStrategy.takeProfit1} ·{" "}
                        {activeStrategy.takeProfit2}
                      </p>
                    </div>
                    <div className="bg-[#05070B] border border-[#2563EB]/35 rounded-lg p-4">
                      <p className="text-[11px] text-[#60A5FA]">
                        Risque max / trade
                      </p>
                      <p className="text-sm font-semibold text-white mt-1">
                        {activeStrategy.maxRiskPerTrade}
                      </p>
                    </div>
                  </div>

                  {/* Indicators */}
                  {activeStrategy.indicators.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                      <span className="text-slate-500 font-medium">
                        Outils &amp; indicateurs conseillés :
                      </span>
                      {activeStrategy.indicators.map((ind, i) => (
                        <span key={i} className="inline-flex items-center gap-3">
                          <span className="text-white">{ind}</span>
                          {i < activeStrategy.indicators.length - 1 && (
                            <span
                              aria-hidden="true"
                              className="text-slate-600"
                            >
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Steps + Pitfalls Two-Column */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                    <div className="lg:col-span-7 space-y-3">
                      <h4 className="font-display text-sm font-bold text-white">
                        Plan d'exécution étape par étape
                      </h4>
                      <ol className="space-y-3">
                        {activeStrategy.steps.map((step, idx) => (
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

                    <div className="lg:col-span-5 bg-[#05070B] border border-white/10 rounded-xl p-5">
                      <h4 className="font-display text-sm font-bold text-white flex items-center gap-2 mb-3">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>
                          Erreurs à éviter ({activeStrategy.levelLabel})
                        </span>
                      </h4>
                      <ul className="space-y-2.5 text-sm text-slate-300 leading-relaxed">
                        {activeStrategy.pitfallsToAvoid.map((pitfall, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-slate-500 mt-0.5">—</span>
                            <span>{pitfall}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </section>

            {/* Risk Management Checklist */}
            <section className="mt-8 bg-[#0B101A] border border-white/10 rounded-xl p-5 sm:p-6">
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2 mb-3">
                <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
                <span>Discipline et gestion du risque</span>
              </h3>
              <ul className="space-y-2 text-sm text-slate-300">
                {dossier.riskChecklist.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-[#60A5FA] font-mono text-xs mt-1">
                      ·
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Balanced End-of-Dossier AdSense Placement */}
            <AdSenseUnit placement="article-bottom" className="mt-8" />

            {/* Sources, Disclaimer & Bottom Exit Controls */}
            <footer className="mt-10 pt-6 border-t border-white/10 space-y-6">
              {dossier.sources.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 mb-2.5">
                    Sources web de référence
                  </p>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {dossier.sources.map((src) => (
                      <a
                        key={src.uri}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#60A5FA] transition-colors"
                      >
                        <span className="truncate max-w-[240px]">
                          {src.title}
                        </span>
                        <ExternalLink className="w-3 h-3 shrink-0 text-slate-500" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-xs text-slate-500 leading-relaxed">
                {dossier.disclaimer}
              </p>

              <div className="pt-4 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B101A] hover:bg-[#111827] border border-white/12 rounded-lg transition-colors whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Retour · {dossier.marketSymbol}</span>
                </button>

                <button
                  type="button"
                  onClick={onGoHome}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Accueil Eradiz</span>
                </button>
              </div>
            </footer>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}
