import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Minus,
  RefreshCw,
} from "lucide-react";
import { FEATURED_MARKETS } from "../data/marketsCatalog";
import { getWatchlistDocId } from "../services/userWorkspaceService";
import type {
  MarketBias,
  MarketCategory,
  MarketNewsItem,
  MarketNewsResponse,
  WatchlistItemRecord,
} from "../types/market";
import { useLanguage } from "../contexts/LanguageContext";
import { AdSenseUnit } from "./AdSenseUnit";
import { MarketLogo, MarketLogoBanner } from "./MarketLogo";
import { MarketSearchBar } from "./MarketSearchBar";
import { TradingViewChartWidget } from "./TradingViewChartWidget";

interface MarketNewsViewProps {
  queryText: string;
  newsData: MarketNewsResponse | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  onSearch: (
    query: string,
    category?: MarketCategory,
    forceRefresh?: boolean,
    silentRefresh?: boolean
  ) => void;
  onSelectNews: (item: MarketNewsItem) => void;
  watchlist: WatchlistItemRecord[];
  onToggleWatchlist: (market: {
    symbol: string;
    name: string;
    category: MarketCategory;
    query: string;
  }) => void;
}

function BiasIndicator({
  bias,
  bullishLabel,
  bearishLabel,
  neutralLabel,
}: {
  bias: MarketBias;
  bullishLabel: string;
  bearishLabel: string;
  neutralLabel: string;
}) {
  if (bias === "haussier") {
    return (
      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
        <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{bullishLabel}</span>
      </span>
    );
  }
  if (bias === "baissier") {
    return (
      <span className="inline-flex items-center gap-1 text-red-400 font-semibold">
        <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{bearishLabel}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[#60A5FA] font-semibold">
      <Minus className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{neutralLabel}</span>
    </span>
  );
}

function resolveClientMarket(queryText: string): {
  symbol: string;
  name: string;
  category: MarketCategory;
} | null {
  const clean = queryText.trim();
  if (!clean) return null;
  const low = clean.toLowerCase();

  const matched = FEATURED_MARKETS.find(
    (m) =>
      m.query.toLowerCase() === low ||
      m.symbol.toLowerCase() === low ||
      m.name.toLowerCase() === low ||
      low.includes(m.symbol.toLowerCase()) ||
      low.includes(m.name.toLowerCase())
  );
  if (matched) {
    return {
      symbol: matched.symbol,
      name: matched.name,
      category: matched.category,
    };
  }

  const shortToken =
    clean
      .split(/\s+/)[0]
      ?.replace(/[^a-zA-Z0-9/.-]/g, "")
      .toUpperCase()
      .slice(0, 12) || "MARKET";

  return {
    symbol: shortToken,
    name: clean.slice(0, 48),
    category: "or-matieres",
  };
}

export function MarketNewsView({
  queryText,
  newsData,
  loading,
  refreshing,
  error,
  onSearch,
  onSelectNews,
  watchlist,
  onToggleWatchlist,
}: MarketNewsViewProps) {
  const { t } = useLanguage();
  const isSaved = newsData
    ? watchlist.some((w) => w.id === getWatchlistDocId(newsData.market.symbol))
    : false;
  const activeEngines = newsData?.market.activeEngines ?? [];
  const clientMarket = resolveClientMarket(queryText);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Top Inline Search Bar */}
      <div className="max-w-3xl mb-8">
        <MarketSearchBar
          size="compact"
          initialQuery={queryText}
          onSearch={(q, cat) => onSearch(q, cat, false)}
          isLoading={loading}
          placeholder={t.search.compactPlaceholder}
        />
      </div>

      {/* Empty State when arriving on Marchés without prior search */}
      {!loading && !error && !newsData && (
        <div className="bg-[#0B101A] border border-white/10 rounded-xl p-6 sm:p-8 space-y-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {t.marketView.chooseTitle}
            </h1>
            <p className="text-sm text-slate-400 mt-2 max-w-2xl">
              {t.marketView.chooseSubtitlePrefix} {FEATURED_MARKETS.length}{" "}
              {t.marketView.chooseSubtitleSuffix}
            </p>
          </div>

          {(["or-matieres", "forex", "crypto", "indices", "actions"] as MarketCategory[]).map(
            (cat) => {
              const catItems = FEATURED_MARKETS.filter((m) => m.category === cat);
              return (
                <div key={cat} className="space-y-3">
                  <h2 className="font-display text-sm font-bold text-[#60A5FA]">
                    {t.categories[cat]} ({catItems.length})
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {catItems.map((m) => (
                      <button
                        key={m.symbol}
                        type="button"
                        onClick={() => onSearch(m.query, m.category, false)}
                        className="p-3.5 text-left bg-[#05070B] hover:bg-[#111827] border border-white/10 hover:border-[#2563EB]/60 rounded-lg transition-colors flex items-center gap-3"
                      >
                        <MarketLogo symbol={m.symbol} name={m.name} size="sm" />
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold text-[#60A5FA]">
                            {m.symbol}
                          </p>
                          <p className="text-sm font-semibold text-white mt-0.5 truncate">
                            {m.name}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            }
          )}
        </div>
      )}

      {/* Loading State — Live TradingView Chart renders immediately while news hydrate */}
      {loading && (
        <div className="space-y-8" aria-busy="true" aria-live="polite">
          <div className="bg-[#0B101A] border border-white/10 rounded-xl p-6 sm:p-8 animate-pulse">
            <div className="h-4 w-40 bg-white/10 rounded mb-4" />
            <div className="h-8 w-64 max-w-full bg-white/15 rounded mb-4" />
            <div className="h-4 w-full max-w-2xl bg-white/10 rounded mb-2" />
            <div className="h-4 w-3/4 max-w-xl bg-white/10 rounded" />
          </div>

          {clientMarket ? (
            <TradingViewChartWidget
              symbol={clientMarket.symbol}
              marketName={clientMarket.name}
              category={clientMarket.category}
            />
          ) : (
            <div className="bg-[#0B101A] border border-white/10 rounded-xl overflow-hidden animate-pulse">
              <div className="p-5 border-b border-white/10 flex items-center justify-between gap-4">
                <div className="h-5 w-48 bg-white/15 rounded" />
                <div className="h-8 w-32 bg-white/10 rounded-lg" />
              </div>
              <div className="h-[440px] sm:h-[540px] bg-white/5" />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-[#0B101A] border border-white/10 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="h-[124px] bg-white/8" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-36 bg-white/10 rounded" />
                  <div className="h-5 w-full bg-white/15 rounded" />
                  <div className="h-4 w-5/6 bg-white/10 rounded" />
                  <div className="h-4 w-2/3 bg-white/8 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error State — Never a dead end: compact alert + live TradingView chart stays accessible */}
      {!loading && error && (
        <div className="space-y-8">
          <div className="bg-[#0B101A] border border-red-500/30 rounded-xl p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                    {t.marketView.loadErrorTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                    {error}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSearch(queryText || "Or XAU/USD", undefined, true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0 w-full sm:w-auto"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span>{t.marketView.retry}</span>
              </button>
            </div>
          </div>

          {clientMarket && (
            <TradingViewChartWidget
              symbol={clientMarket.symbol}
              marketName={clientMarket.name}
              category={clientMarket.category}
            />
          )}
        </div>
      )}

      {/* Populated Market Overview + Clickable News Feed */}
      {!loading && !error && newsData && (
        <div className="space-y-10">
          {/* Market Macro Overview */}
          <section className="bg-[#0B101A] border border-white/10 rounded-xl p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-2xl bg-[#05070B] border border-white/10 shrink-0">
                    <MarketLogo
                      symbol={newsData.market.symbol}
                      name={newsData.market.name}
                      size="lg"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-1">
                      <span className="font-mono font-semibold text-[#60A5FA]">
                        {newsData.market.symbol}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{t.categories[newsData.market.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.marketView.volatility} {newsData.market.volatility}
                      </span>
                    </div>

                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight truncate">
                      {newsData.market.name}
                    </h1>
                  </div>
                </div>

                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
                  {newsData.market.macroSummary}
                </p>

                {newsData.market.keyCatalysts.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-white/8 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                    <span className="text-slate-500 font-medium">
                      {t.marketView.catalysts}
                    </span>
                    {newsData.market.keyCatalysts.map((cat, idx) => (
                      <span key={idx} className="inline-flex items-center gap-4">
                        <span>{cat}</span>
                        {idx < newsData.market.keyCatalysts.length - 1 && (
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Price & Actions Column */}
              <div className="lg:w-80 shrink-0 flex flex-col justify-between gap-5 lg:border-l lg:border-white/10 lg:pl-6">
                <div>
                  <p className="text-xs text-slate-400">
                    {newsData.market.livePriceConfirmed
                      ? t.marketView.liveSpotPrice
                      : t.marketView.indicativePrice}
                  </p>
                  <p className="font-mono tabular-nums text-2xl font-bold text-white mt-1">
                    {newsData.market.indicativePrice}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    <BiasIndicator
                      bias={newsData.market.bias}
                      bullishLabel={t.marketView.biasBullish}
                      bearishLabel={t.marketView.biasBearish}
                      neutralLabel={t.marketView.biasNeutral}
                    />
                    <span className="text-slate-500">·</span>
                    <span className="font-mono tabular-nums text-slate-300">
                      {newsData.market.priceChangeText}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onToggleWatchlist({
                        symbol: newsData.market.symbol,
                        name: newsData.market.name,
                        category: newsData.market.category,
                        query: newsData.market.query,
                      })
                    }
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                      isSaved
                        ? "bg-[#2563EB]/15 border-[#2563EB]/50 text-[#60A5FA]"
                        : "bg-[#05070B] border-white/12 text-white hover:border-[#2563EB]"
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="w-4 h-4" />
                        <span>{t.marketView.following}</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-4 h-4" />
                        <span>{t.marketView.follow}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={refreshing}
                    onClick={() =>
                      onSearch(
                        newsData.market.query,
                        newsData.market.category,
                        true,
                        true
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:text-white bg-[#05070B] border border-white/12 hover:border-[#2563EB]/60 rounded-lg transition-colors whitespace-nowrap disabled:opacity-60"
                    title={t.marketView.refresh}
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-[#60A5FA]" : ""}`}
                    />
                    <span>
                      {refreshing ? t.marketView.updating : t.marketView.refresh}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Active Multi-Engine Source Strip */}
            {activeEngines.length > 0 && (
              <div className="mt-5 pt-4 border-t border-white/8 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                <span className="text-slate-500 font-medium">
                  {t.marketView.sourceEngines}
                </span>
                {activeEngines.map((eng, i) => (
                  <span key={eng} className="inline-flex items-center gap-2.5">
                    <span className="text-slate-200">{eng}</span>
                    {i < activeEngines.length - 1 && (
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Interactive TradingView Technical Analysis Chart */}
          <TradingViewChartWidget
            symbol={newsData.market.symbol}
            marketName={newsData.market.name}
            category={newsData.market.category}
          />

          {/* Strategic AdSense Placement between Chart & News Grid */}
          <AdSenseUnit placement="market-mid" />

          {/* Clickable News Articles Grid */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {t.marketView.recentNewsTitle} — {newsData.market.symbol}
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  {t.marketView.recentNewsSubtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {newsData.news.map((item) => {
                return (
                  <article
                    key={item.id}
                    className="group bg-[#0B101A] border border-white/10 hover:border-[#2563EB]/70 rounded-xl overflow-hidden flex flex-col transition-colors duration-200"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectNews(item)}
                      className="text-left flex-1 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
                    >
                      <MarketLogoBanner
                        symbol={newsData.market.symbol}
                        name={newsData.market.name}
                        categoryLabel={item.sourceName}
                        subtitle={item.publishedLabel}
                        compact
                      />

                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                          <span className="text-slate-200 font-medium">
                            {item.sourceName}
                          </span>
                          {item.sourceEngine && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-slate-400">
                                {item.sourceEngine}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{item.publishedLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              item.impact === "haussier"
                                ? "text-emerald-400"
                                : item.impact === "baissier"
                                  ? "text-red-400"
                                  : "text-[#60A5FA]"
                            }
                          >
                            {item.impact === "haussier"
                              ? t.marketView.biasBullish
                              : item.impact === "baissier"
                                ? t.marketView.biasBearish
                                : t.marketView.biasNeutral}
                          </span>
                        </div>

                        <h3 className="font-display text-base sm:text-lg font-bold text-white group-hover:text-[#60A5FA] transition-colors mt-2.5 leading-snug">
                          {item.title}
                        </h3>

                        <p className="text-sm text-slate-300 mt-2.5 leading-relaxed flex-1">
                          {item.summary}
                        </p>

                        <p className="text-xs text-slate-400 mt-4 pt-3 border-t border-white/8">
                          {item.angle}
                        </p>

                        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] group-hover:text-white transition-colors">
                          <span>{t.marketView.readArticleCta}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Balanced End-of-Feed AdSense Placement */}
          <AdSenseUnit placement="market-bottom" />

          {/* Verified Grounding Sources */}
          {newsData.sources.length > 0 && (
            <section className="pt-6 border-t border-white/10">
              <p className="text-xs font-semibold text-slate-400 mb-3">
                {t.marketView.liveWebSources}
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {newsData.sources.map((src) => (
                  <a
                    key={src.uri}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#60A5FA] transition-colors"
                  >
                    <span className="truncate max-w-[220px]">{src.title}</span>
                    <ExternalLink className="w-3 h-3 shrink-0 text-slate-500" />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
