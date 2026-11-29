import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { MarketCategory, MarketNewsItem } from "../types/market";
import { MarketLogo } from "./MarketLogo";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MarketOverviewSkeletonProps {
  symbol?: string;
  name?: string;
  categoryLabel?: string;
}

export function MarketOverviewSkeleton({
  symbol,
  name,
  categoryLabel,
}: MarketOverviewSkeletonProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: EASE_SMOOTH }}
      className="relative overflow-hidden bg-[#0B101A] border border-white/10 rounded-xl p-6 sm:p-8"
      aria-label="Chargement de la synthèse de marché"
    >
      {/* Slim indeterminate cobalt progress line along top border */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-white/5 overflow-hidden">
        <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#3B82F6] to-transparent loading-bar-sweep" />
      </div>

      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
        {/* Left column: Official Logo + Identity + Macro Summary */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-2xl bg-[#05070B] border border-white/10 shrink-0">
              {symbol ? (
                <MarketLogo symbol={symbol} name={name || symbol} size="lg" />
              ) : (
                <div className="w-14 h-14 rounded-full skeleton-block-strong" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              {symbol ? (
                <>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono font-semibold text-[#60A5FA]">
                      {symbol}
                    </span>
                    {categoryLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{categoryLabel}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="inline-block h-3 w-24 rounded skeleton-block align-middle" />
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight truncate">
                    {name || symbol}
                  </h1>
                </>
              ) : (
                <>
                  <div className="h-3.5 w-44 rounded skeleton-block" />
                  <div className="h-7 w-64 max-w-full rounded-md skeleton-block-strong" />
                </>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-2.5 max-w-3xl">
            <div className="h-3.5 w-full rounded skeleton-block" />
            <div className="h-3.5 w-11/12 rounded skeleton-block" />
            <div className="h-3.5 w-3/4 rounded skeleton-block" />
          </div>

          <div className="mt-5 pt-4 border-t border-white/8 flex flex-wrap items-center gap-3">
            <div className="h-3 w-20 rounded skeleton-block" />
            <div className="h-3 w-36 rounded skeleton-block-strong" />
            <div className="h-3 w-40 rounded skeleton-block" />
            <div className="h-3 w-28 rounded skeleton-block" />
          </div>
        </div>

        {/* Right column: Live Price + Actions */}
        <div className="lg:w-80 shrink-0 flex flex-col justify-between gap-5 lg:border-l lg:border-white/10 lg:pl-6">
          <div className="space-y-2.5">
            <div className="h-3 w-28 rounded skeleton-block" />
            <div className="h-8 w-44 rounded-md skeleton-block-strong" />
            <div className="flex items-center gap-3 pt-0.5">
              <div className="h-3.5 w-20 rounded skeleton-block" />
              <div className="h-3.5 w-24 rounded skeleton-block" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 h-10 rounded-lg skeleton-block-strong" />
            <div className="w-28 h-10 rounded-lg skeleton-block" />
          </div>
        </div>
      </div>

      {/* Active Source Engines Strip Skeleton */}
      <div className="mt-5 pt-4 border-t border-white/8 flex flex-wrap items-center gap-3">
        <div className="h-3 w-28 rounded skeleton-block" />
        <div className="h-3 w-24 rounded skeleton-block-strong" />
        <div className="h-3 w-20 rounded skeleton-block" />
        <div className="h-3 w-24 rounded skeleton-block" />
      </div>
    </motion.section>
  );
}

export function MarketForecastSkeleton() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: EASE_SMOOTH }}
      className="bg-[#0B101A] border border-white/10 rounded-xl p-6 sm:p-8 space-y-6"
      aria-label="Chargement des prévisions détaillées pour débutants"
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-6 border-b border-white/10">
        <div className="flex-1 space-y-3">
          <div className="h-3.5 w-64 max-w-full rounded skeleton-block" />
          <div className="h-6 w-96 max-w-full rounded-md skeleton-block-strong" />
          <div className="h-3.5 w-full max-w-2xl rounded skeleton-block" />
          <div className="h-3.5 w-5/6 max-w-xl rounded skeleton-block" />
        </div>
        <div className="lg:w-72 shrink-0 bg-[#05070B] border border-white/8 rounded-xl p-4 space-y-2.5">
          <div className="h-3 w-36 rounded skeleton-block" />
          <div className="h-5 w-44 rounded skeleton-block-strong" />
          <div className="h-3 w-full rounded skeleton-block" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="bg-[#05070B] border border-white/8 rounded-xl p-4 space-y-2.5"
          >
            <div className="h-3 w-28 rounded skeleton-block" />
            <div className="h-6 w-32 rounded-md skeleton-block-strong" />
            <div className="h-3 w-full rounded skeleton-block" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="bg-[#05070B] border border-white/8 rounded-xl p-5 space-y-3"
          >
            <div className="h-4 w-56 rounded skeleton-block-strong" />
            <div className="h-9 w-full rounded-lg skeleton-block" />
            <div className="h-3.5 w-11/12 rounded skeleton-block" />
            <div className="h-3.5 w-3/4 rounded skeleton-block" />
          </div>
        ))}
      </div>
    </motion.section>
  );
}

export function MarketNewsGridSkeleton() {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: EASE_SMOOTH }}
      aria-label="Chargement des actualités du marché"
    >
      <div className="mb-6 space-y-2">
        <div className="h-6 w-64 max-w-full rounded-md skeleton-block-strong" />
        <div className="h-3.5 w-96 max-w-full rounded skeleton-block" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.28,
              delay: idx * 0.045,
              ease: EASE_SMOOTH,
            }}
            className="bg-[#0B101A] border border-white/10 rounded-xl overflow-hidden flex flex-col"
          >
            {/* Matches MarketLogoBanner compact height (124px) */}
            <div className="p-4 min-h-[124px] bg-[#080D18] border-b border-white/8 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-3">
                <div className="p-2 rounded-2xl bg-[#05070B] border border-white/10">
                  <div className="w-11 h-11 rounded-full skeleton-block-strong" />
                </div>
                <div className="h-3 w-20 rounded skeleton-block" />
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="h-3.5 w-16 rounded skeleton-block-strong" />
                <div className="h-3 w-20 rounded skeleton-block" />
              </div>
            </div>

            {/* Matches News Card Body */}
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-center gap-2">
                <div className="h-3 w-20 rounded skeleton-block" />
                <div className="h-3 w-14 rounded skeleton-block" />
                <div className="h-3 w-16 rounded skeleton-block" />
              </div>

              <div className="mt-3 space-y-2">
                <div className="h-4 w-full rounded skeleton-block-strong" />
                <div className="h-4 w-4/5 rounded skeleton-block-strong" />
              </div>

              <div className="mt-3 space-y-2 flex-1">
                <div className="h-3.5 w-full rounded skeleton-block" />
                <div className="h-3.5 w-11/12 rounded skeleton-block" />
                <div className="h-3.5 w-2/3 rounded skeleton-block" />
              </div>

              <div className="mt-4 pt-3 border-t border-white/8">
                <div className="h-3 w-5/6 rounded skeleton-block" />
              </div>

              <div className="mt-4">
                <div className="h-3.5 w-36 rounded skeleton-block-strong" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}

interface ArticleDossierSkeletonProps {
  marketLabel: string;
  pendingNews: MarketNewsItem | null;
  category?: MarketCategory;
}

const DOSSIER_STAGES = [
  "Agrégation des dépêches et sources web en direct…",
  "Calcul des supports S1/S2, pivot et résistances R1/R2…",
  "Rédaction des stratégies Débutant, Intermédiaire et Avancé…",
];

export function ArticleDossierSkeleton({
  marketLabel,
  pendingNews,
}: ArticleDossierSkeletonProps) {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % DOSSIER_STAGES.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  const displaySymbol = marketLabel || "MARCHÉ";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.26, ease: EASE_SMOOTH }}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10"
      aria-busy="true"
      aria-live="polite"
    >
      {/* 1. Editorial Header & Live Progression Context */}
      <header className="relative overflow-hidden bg-[#0B101A] border border-white/10 rounded-2xl p-6 sm:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-white/5 overflow-hidden">
          <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#3B82F6] to-transparent loading-bar-sweep" />
        </div>

        <div className="flex items-start gap-4">
          <div className="p-2 rounded-2xl bg-[#05070B] border border-white/10 shrink-0">
            <MarketLogo symbol={displaySymbol} name={displaySymbol} size="md" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono font-semibold text-[#60A5FA]">
                {displaySymbol}
              </span>
              {pendingNews?.sourceName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{pendingNews.sourceName}</span>
                </>
              )}
              {pendingNews?.publishedLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{pendingNews.publishedLabel}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-xl sm:text-3xl font-bold text-white mt-2 leading-snug tracking-tight [text-wrap:balance]">
              {pendingNews?.title || `Rédaction du dossier ${displaySymbol}`}
            </h1>

            {pendingNews?.summary ? (
              <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed max-w-3xl">
                {pendingNews.summary}
              </p>
            ) : (
              <div className="mt-3 space-y-2 max-w-2xl">
                <div className="h-4 w-full rounded skeleton-block" />
                <div className="h-4 w-4/5 rounded skeleton-block" />
              </div>
            )}

            {/* Smooth stage stepper */}
            <div className="mt-5 pt-4 border-t border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs font-medium text-[#60A5FA]">
                {DOSSIER_STAGES[stageIndex]}
              </p>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {DOSSIER_STAGES.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      i <= stageIndex
                        ? "w-7 bg-[#2563EB]"
                        : "w-4 bg-white/12"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Key Figures KPI Strip Skeleton (matches grid-cols-2 lg:grid-cols-4) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: i * 0.04, ease: EASE_SMOOTH }}
            className="bg-[#0B101A] border border-white/10 rounded-xl p-4 space-y-2.5"
          >
            <div className="h-3 w-24 rounded skeleton-block" />
            <div className="h-6 w-28 rounded-md skeleton-block-strong" />
            <div className="h-3 w-full rounded skeleton-block" />
          </motion.div>
        ))}
      </section>

      {/* 3. Editorial Sections Skeleton */}
      <section className="space-y-8">
        {[0, 1].map((sec) => (
          <div key={sec} className="space-y-4">
            <div className="h-6 w-72 max-w-full rounded-md skeleton-block-strong" />
            <div className="space-y-2.5">
              <div className="h-4 w-full rounded skeleton-block" />
              <div className="h-4 w-11/12 rounded skeleton-block" />
              <div className="h-4 w-5/6 rounded skeleton-block" />
            </div>
            <div className="space-y-2.5 pt-1">
              <div className="h-4 w-full rounded skeleton-block" />
              <div className="h-4 w-9/12 rounded skeleton-block" />
            </div>
            {sec === 0 && (
              <div className="mt-4 bg-[#0B101A] border border-white/10 rounded-xl p-5 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-3 w-32 rounded skeleton-block" />
                  <div className="h-3.5 w-64 max-w-full rounded skeleton-block" />
                </div>
                <div className="h-7 w-24 rounded-md skeleton-block-strong shrink-0" />
              </div>
            )}
          </div>
        ))}
      </section>

      {/* 4. Interactive Chart & 5 Reference Levels Strip Skeleton */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-2">
            <div className="h-3 w-36 rounded skeleton-block" />
            <div className="h-6 w-64 max-w-full rounded-md skeleton-block-strong" />
          </div>
          <div className="h-9 w-56 rounded-lg skeleton-block" />
        </div>

        <div className="bg-[#0B101A] border border-white/10 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-white/8 flex items-center justify-between gap-3">
            <div className="h-4 w-44 rounded skeleton-block-strong" />
            <div className="h-7 w-32 rounded-md skeleton-block" />
          </div>
          <div className="h-[340px] sm:h-[420px] p-6 flex flex-col justify-between">
            <div className="grid grid-cols-6 gap-3 h-full items-end">
              {[42, 58, 52, 71, 66, 84].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="rounded-t-md skeleton-block opacity-70"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="bg-[#0B101A] border border-white/10 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-[#05070B] border border-white/8 rounded-lg px-3 py-2.5 space-y-2"
            >
              <div className="h-3 w-16 rounded skeleton-block" />
              <div className="h-4 w-20 rounded skeleton-block-strong" />
            </div>
          ))}
        </div>
      </section>

      {/* 5. 3-Tier Trading Strategies Card Skeleton */}
      <section className="bg-[#0B101A] border border-white/10 rounded-xl p-5 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div className="space-y-2">
            <div className="h-3 w-48 rounded skeleton-block" />
            <div className="h-6 w-64 max-w-full rounded-md skeleton-block-strong" />
          </div>
          <div className="h-10 w-72 max-w-full rounded-lg skeleton-block" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-[#05070B] border border-white/10 rounded-lg p-4 space-y-2"
            >
              <div className="h-3 w-24 rounded skeleton-block" />
              <div className="h-4 w-28 rounded skeleton-block-strong" />
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
