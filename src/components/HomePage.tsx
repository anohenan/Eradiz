import { useState } from "react";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  TrendingUp,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  EDITORIAL_IMAGES,
  FEATURED_MARKETS,
} from "../data/marketsCatalog";
import { getWatchlistDocId } from "../services/userWorkspaceService";
import type {
  AppView,
  FeaturedMarket,
  MarketCategory,
  WatchlistItemRecord,
} from "../types/market";
import { useLanguage } from "../contexts/LanguageContext";
import { AdSenseUnit } from "./AdSenseUnit";
import { LanguageSelector } from "./LanguageSelector";
import { MarketLogo, MarketLogoBanner } from "./MarketLogo";
import { MarketSearchBar } from "./MarketSearchBar";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface HomePageProps {
  onSelectMarket: (query: string, category?: MarketCategory) => void;
  onNavigate: (view: AppView) => void;
  watchlist: WatchlistItemRecord[];
  onToggleWatchlist: (market: {
    symbol: string;
    name: string;
    category: MarketCategory;
    query: string;
  }) => void;
  isSearching: boolean;
}

type FilterTab = "all" | MarketCategory;

export function HomePage({
  onSelectMarket,
  onNavigate,
  watchlist,
  onToggleWatchlist,
  isSearching,
}: HomePageProps) {
  const { t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [showAllMarkets, setShowAllMarkets] = useState(false);

  const countByCategory = (cat: MarketCategory) =>
    FEATURED_MARKETS.filter((m) => m.category === cat).length;

  const filterTabs: Array<{ id: FilterTab; label: string }> = [
    { id: "all", label: `${t.home.filterAll} (${FEATURED_MARKETS.length})` },
    { id: "or-matieres", label: `${t.categories["or-matieres"]} (${countByCategory("or-matieres")})` },
    { id: "forex", label: `${t.categories.forex} (${countByCategory("forex")})` },
    { id: "crypto", label: `${t.categories.crypto} (${countByCategory("crypto")})` },
    { id: "indices", label: `${t.categories.indices} (${countByCategory("indices")})` },
    { id: "actions", label: `${t.categories.actions} (${countByCategory("actions")})` },
  ];

  // Curated cross-category showcase when "Tous" is collapsed so all 5 universes appear immediately
  const FLAGSHIP_ALL_SYMBOLS = new Set([
    "XAU/USD",
    "WTI",
    "XAG/USD",
    "EUR/USD",
    "GBP/USD",
    "USD/JPY",
    "BTC/USD",
    "ETH/USD",
    "SOL/USD",
    "NAS100",
    "CAC40",
    "NVDA",
  ]);

  const filteredMarkets: FeaturedMarket[] =
    activeFilter === "all"
      ? FEATURED_MARKETS
      : FEATURED_MARKETS.filter((m) => m.category === activeFilter);

  const visibleMarkets: FeaturedMarket[] =
    activeFilter === "all" && !showAllMarkets
      ? FEATURED_MARKETS.filter((m) => FLAGSHIP_ALL_SYMBOLS.has(m.symbol))
      : filteredMarkets;

  const quickPrompts = [
    { label: "Or (XAU/USD)", query: "Or XAU/USD cours et actualités", cat: "or-matieres" as MarketCategory },
    { label: "EUR/USD", query: "EUR/USD Forex BCE Fed actualités", cat: "forex" as MarketCategory },
    { label: "Bitcoin (BTC)", query: "Bitcoin BTC actualités marché crypto", cat: "crypto" as MarketCategory },
    { label: "Nasdaq 100", query: "Nasdaq 100 NAS100 indice technologique US actualités", cat: "indices" as MarketCategory },
    { label: "Nvidia (NVDA)", query: "Nvidia NVDA action bourse IA actualités", cat: "actions" as MarketCategory },
    { label: "CAC 40", query: "CAC 40 Bourse de Paris Euronext actualités", cat: "indices" as MarketCategory },
    { label: "Pétrole WTI", query: "Pétrole WTI Brent OPEP actualités", cat: "or-matieres" as MarketCategory },
  ];

  const watchlistIds = new Set(watchlist.map((w) => w.id));

  return (
    <div className="relative bg-[#05070B] text-white">
      {/* Slim indeterminate Cobalt sweep bar when launching a market query */}
      <AnimatePresence>
        {isSearching && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none fixed top-16 inset-x-0 z-30 h-[2px] bg-white/5 overflow-hidden"
            aria-hidden="true"
          >
            <div className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#3B82F6] to-transparent loading-bar-sweep" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. HERO SECTION — Full-bleed dark editorial presence */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <img
            src={EDITORIAL_IMAGES.hero}
            alt="Salle de marchés institutionnelle Eradiz"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#05070B]/85 via-[#05070B]/80 to-[#05070B]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070B] via-[#05070B]/70 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24">
          {/* Top Hero Row: Kicker + Popular-App Language Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <p className="text-xs sm:text-sm font-medium text-[#60A5FA]">
              {t.home.heroKicker}
            </p>
            <LanguageSelector align="right" direction="down" />
          </div>

          <div className="max-w-3xl">
            <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold tracking-tight leading-[1.08] text-white [text-wrap:balance]">
              {t.home.heroTitle}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {t.home.heroSubtitle}
            </p>

            {/* Prominent Central Search Bar */}
            <div className="mt-8 max-w-2xl">
              <MarketSearchBar
                size="hero"
                onSearch={onSelectMarket}
                isLoading={isSearching}
              />

              {/* Clean Quick-Launch Text Links */}
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                <span className="text-slate-500">{t.home.quickAccess}</span>
                {quickPrompts.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onSelectMarket(item.query, item.cat)}
                    className="text-slate-300 hover:text-[#60A5FA] underline-offset-4 hover:underline transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quantified Value Strip below hero */}
          <div className="mt-14 pt-8 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono tabular-nums text-2xl font-semibold text-white">
                {FEATURED_MARKETS.length} {t.home.statMarketsSuffix}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {t.home.statMarketsDesc}
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl font-semibold text-white">
                {t.home.statWebTitle}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {t.home.statWebDesc}
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl font-semibold text-white">
                {t.home.statLevelsTitle}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {t.home.statLevelsDesc}
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl font-semibold text-white">
                {t.home.statChartsTitle}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {t.home.statChartsDesc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK-ACCESS FLAGSHIP MARKETS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-[#60A5FA] mb-2">
              {t.home.featuredKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {t.home.featuredTitle}
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filtrer par classe d'actifs"
            className="flex items-center gap-1 p-1 bg-[#0B101A] border border-white/10 rounded-lg max-w-full overflow-x-auto self-start md:self-auto"
          >
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeFilter === tab.id
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Single-Elevation Grid with smooth filter & expand transitions */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeFilter}-${showAllMarkets ? "all" : "flagship"}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: EASE_SMOOTH }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {visibleMarkets.map((market, idx) => {
              const saved = watchlistIds.has(getWatchlistDocId(market.symbol));

              return (
                <motion.article
                  key={market.symbol}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.26,
                    delay: Math.min(idx * 0.025, 0.22),
                    ease: EASE_SMOOTH,
                  }}
                  className="group bg-[#0B101A] border border-white/10 hover:border-[#2563EB]/60 rounded-xl overflow-hidden transition-colors duration-200 flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onSelectMarket(market.query, market.category)}
                    className="w-full text-left focus-visible:outline-none"
                  >
                    <MarketLogoBanner
                      symbol={market.symbol}
                      name={market.name}
                      categoryLabel={t.categories[market.category]}
                      subtitle={market.sessionNote}
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectMarket(market.query, market.category)
                        }
                        className="text-left focus-visible:outline-none"
                      >
                        <h3 className="font-display text-lg font-bold text-white group-hover:text-[#60A5FA] transition-colors">
                          {market.name}
                        </h3>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleWatchlist({
                            symbol: market.symbol,
                            name: market.name,
                            category: market.category,
                            query: market.query,
                          })
                        }
                        className={`p-2 rounded-lg border transition-colors shrink-0 ${
                          saved
                            ? "bg-[#2563EB]/15 border-[#2563EB]/50 text-[#60A5FA]"
                            : "bg-transparent border-white/10 text-slate-400 hover:text-white hover:border-white/25"
                        }`}
                        title={
                          saved ? "Retirer des favoris" : "Ajouter aux favoris"
                        }
                        aria-label={
                          saved
                            ? `Retirer ${market.name} des favoris`
                            : `Ajouter ${market.name} aux favoris`
                        }
                      >
                        {saved ? (
                          <BookmarkCheck className="w-4 h-4" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                      {market.tagline}
                    </p>

                    <p className="text-xs text-slate-400 mt-4 pt-3 border-t border-white/8">
                      {market.keyDrivers}
                    </p>

                    <div className="mt-4 pt-2 flex items-center justify-between gap-3">
                      <span className="text-[11px] text-slate-500">
                        {market.sessionNote}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectMarket(market.query, market.category)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] hover:text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>{t.home.newsAction}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {activeFilter === "all" && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllMarkets((prev) => !prev)}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-white bg-[#0B101A] hover:bg-[#111827] border border-white/15 hover:border-[#2563EB]/60 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>
                {showAllMarkets
                  ? t.home.showFlagshipOnly
                  : `${t.home.showAllMarketsPrefix} ${FEATURED_MARKETS.length} ${t.home.showAllMarketsSuffix}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Strategic Mid-Page AdSense Placement */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AdSenseUnit placement="home-mid" className="mb-10" />
      </div>

      {/* 3. ASYMMETRIC EDITORIAL METHODOLOGY BAND */}
      <section className="border-t border-white/10 bg-[#080C14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#60A5FA] mb-2">
                  {t.home.methodKicker}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {t.home.methodTitle}
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                  {t.home.methodSubtitle}
                </p>

                <div className="mt-8 space-y-6 divide-y divide-white/8">
                  <div className="pt-2">
                    <h3 className="font-display text-base font-bold text-white">
                      {t.home.step1Title}
                    </h3>
                    <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
                      {t.home.step1Desc}
                    </p>
                  </div>
                  <div className="pt-6">
                    <h3 className="font-display text-base font-bold text-white">
                      {t.home.step2Title}
                    </h3>
                    <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
                      {t.home.step2Desc}
                    </p>
                  </div>
                  <div className="pt-6">
                    <h3 className="font-display text-base font-bold text-white">
                      {t.home.step3Title}
                    </h3>
                    <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
                      {t.home.step3Desc}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onNavigate("strategies")}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>{t.home.exploreStrategies}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 rounded-xl border border-white/10 bg-[#0B101A] p-6 flex flex-col justify-between gap-6">
                <div className="flex flex-wrap items-center gap-3">
                  <MarketLogo symbol="XAU/USD" name="Or" size="lg" />
                  <MarketLogo symbol="XAG/USD" name="Argent" size="lg" />
                  <MarketLogo symbol="WTI" name="Pétrole WTI" size="lg" />
                  <MarketLogo symbol="NGAS" name="Gaz Naturel" size="lg" />
                </div>
                <div>
                  <p className="text-xs text-[#60A5FA] font-mono">
                    {t.home.tileCommoditiesLabel}
                  </p>
                  <p className="text-sm font-semibold text-white mt-1">
                    {t.home.tileCommoditiesDesc}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0B101A] p-5 flex flex-col justify-between gap-5">
                <div className="flex items-center gap-2.5">
                  <MarketLogo symbol="EUR/USD" name="EUR/USD" size="md" />
                  <MarketLogo symbol="GBP/USD" name="GBP/USD" size="md" />
                  <MarketLogo symbol="USD/JPY" name="USD/JPY" size="md" />
                </div>
                <div>
                  <p className="text-xs text-[#60A5FA] font-mono">Forex &amp; DXY</p>
                  <p className="text-xs font-medium text-white mt-1">
                    {t.home.tileForexDesc}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0B101A] p-5 flex flex-col justify-between gap-5">
                <div className="flex items-center gap-2.5">
                  <MarketLogo symbol="BTC/USD" name="Bitcoin" size="md" />
                  <MarketLogo symbol="ETH/USD" name="Ethereum" size="md" />
                  <MarketLogo symbol="SOL/USD" name="Solana" size="md" />
                </div>
                <div>
                  <p className="text-xs text-[#60A5FA] font-mono">BTC · ETH · SOL</p>
                  <p className="text-xs font-medium text-white mt-1">
                    {t.home.tileCryptoDesc}
                  </p>
                </div>
              </div>

              <div className="sm:col-span-2 rounded-xl border border-white/10 bg-[#0B101A] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <MarketLogo symbol="NAS100" name="Nasdaq 100" size="md" />
                  <MarketLogo symbol="CAC40" name="CAC 40" size="md" />
                  <MarketLogo symbol="NVDA" name="Nvidia" size="md" />
                  <MarketLogo symbol="AAPL" name="Apple" size="md" />
                  <MarketLogo symbol="TSLA" name="Tesla" size="md" />
                </div>
                <div className="sm:text-right">
                  <p className="text-xs text-[#60A5FA] font-mono">
                    {t.home.tileIndicesLabel}
                  </p>
                  <p className="text-xs font-medium text-white mt-0.5">
                    {t.home.tileIndicesDesc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Balanced Section Break AdSense Placement */}
          <AdSenseUnit placement="home-guide" className="mt-12" />
        </div>
      </section>

      {/* 4. ORIGINAL EDITORIAL FINANCIAL GUIDE (Rich Publisher Content for Readers & Search/AdSense) */}
      <section className="border-t border-white/10 bg-[#05070B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-medium text-[#60A5FA] mb-2">
              Repères fondamentaux &amp; éducation financière
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Comprendre les moteurs des marchés financiers avant d'intervenir
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              Une analyse fiable combine toujours le contexte macroéconomique du
              jour, la structure technique des prix et une gestion rigoureuse de
              la taille de position. Voici les piliers suivis quotidiennement
              par la rédaction Eradiz.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-[#0B101A] border border-white/10 rounded-xl p-6 space-y-3">
              <h3 className="font-display text-lg font-bold text-white">
                Or (XAU/USD) &amp; taux réels américains
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                L'once d'or réagit directement aux rendements réels des bons du
                Trésor américain à 10 ans, à la trajectoire du Dollar Index
                (DXY) et aux achats des banques centrales. Avant chaque
                publication d'inflation (CPI) ou décision de la Fed, il est
                essentiel d'identifier les supports et résistances hebdomadaires
                plutôt que de poursuivre une bougie volatile.
              </p>
            </article>

            <article className="bg-[#0B101A] border border-white/10 rounded-xl p-6 space-y-3">
              <h3 className="font-display text-lg font-bold text-white">
                Forex (EUR/USD, GBP/USD, USD/JPY) &amp; banques centrales
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Sur le marché des changes, le différentiel de taux d'intérêt
                entre la Réserve fédérale (Fed), la Banque centrale européenne
                (BCE) et la Banque du Japon (BoJ) dicte les tendances de fond.
                Les chevauchements entre les sessions de Londres et de New York
                concentrent la liquidité la plus propre pour les setups intraday
                et swing.
              </p>
            </article>

            <article className="bg-[#0B101A] border border-white/10 rounded-xl p-6 space-y-3">
              <h3 className="font-display text-lg font-bold text-white">
                Cryptomonnaies, Indices &amp; gestion du risque
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Le Bitcoin (BTC), l'Ethereum (ETH) et le Nasdaq 100 partagent
                une forte sensibilité à la liquidité mondiale et à l'appétit
                pour le risque. Quelle que soit la classe d'actifs, limiter le
                risque entre 0,5 % et 1 % du capital par position et définir un
                seuil d'invalidation précis reste la base d'une discipline
                durable.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 5. VISIBLE FAQ MATCHING SCHEMA.ORG FAQPAGE FOR SEARCH & AI OVERVIEWS */}
      <section
        aria-label="Questions fréquentes sur Eradiz"
        className="border-t border-white/10 bg-[#080C14]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-medium text-[#60A5FA] mb-1.5">
              À propos d'Eradiz (eradiz.site)
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              Questions fréquentes sur Eradiz
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#0B101A] border border-white/10 rounded-xl p-5 space-y-2">
              <h3 className="font-display text-sm sm:text-base font-bold text-white">
                Qu'est-ce que Eradiz (eradiz.site) ?
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Eradiz (eradiz.site) est une plateforme web gratuite dédiée à la
                veille d'actualités sur les marchés financiers, aux prévisions
                expliquées pour débutants, à l'analyse technique via TradingView
                et aux stratégies de trading pédagogiques par niveau.
              </p>
            </div>

            <div className="bg-[#0B101A] border border-white/10 rounded-xl p-5 space-y-2">
              <h3 className="font-display text-sm sm:text-base font-bold text-white">
                Quels marchés financiers sont suivis sur Eradiz ?
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Eradiz couvre 48 actifs répartis en 5 classes : Or (XAU/USD) et
                matières premières, Forex (EUR/USD, GBP/USD, USD/JPY, DXY),
                Cryptomonnaies (BTC, ETH, SOL), Indices mondiaux (Nasdaq 100,
                S&amp;P 500, CAC 40, DAX 40) et grandes Actions (Nvidia, Apple,
                Tesla).
              </p>
            </div>

            <div className="bg-[#0B101A] border border-white/10 rounded-xl p-5 space-y-2">
              <h3 className="font-display text-sm sm:text-base font-bold text-white">
                L'accès aux analyses et graphiques est-il gratuit ?
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Oui, la consultation des actualités de marché, des prévisions
                détaillées pour débutants, des graphiques interactifs
                TradingView et des dossiers éditoriaux sur eradiz.site est
                accessible gratuitement et sans inscription obligatoire.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
