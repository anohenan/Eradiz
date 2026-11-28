import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  CandlestickChart,
  ExternalLink,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import type { MarketCategory } from "../types/market";
import { resolveTradingViewSymbol } from "../utils/tradingViewSymbols";
import { MarketLogo } from "./MarketLogo";

type ChartInterval = "15" | "60" | "240" | "D" | "W";
type StudyPreset = "clean" | "momentum" | "trend";
type WidgetViewMode = "chart" | "technicals";

interface TradingViewChartWidgetProps {
  symbol: string;
  marketName: string;
  category?: MarketCategory;
  defaultInterval?: ChartInterval;
  compactHeader?: boolean;
  allowFullscreen?: boolean;
}

const INTERVAL_OPTIONS: Array<{
  value: ChartInterval;
  label: string;
  taInterval: string;
}> = [
  { value: "15", label: "15m", taInterval: "15m" },
  { value: "60", label: "1H", taInterval: "1h" },
  { value: "240", label: "4H", taInterval: "4h" },
  { value: "D", label: "1J", taInterval: "1D" },
  { value: "W", label: "1S", taInterval: "1W" },
];

const STUDY_PRESETS: Array<{
  id: StudyPreset;
  label: string;
  studies: string[];
}> = [
  {
    id: "clean",
    label: "Épuré",
    studies: [],
  },
  {
    id: "momentum",
    label: "RSI + MACD",
    studies: ["STD;RSI", "STD;MACD"],
  },
  {
    id: "trend",
    label: "EMA + Bollinger",
    studies: ["STD;EMA", "STD;Bollinger_Bands"],
  },
];

export function TradingViewChartWidget({
  symbol,
  marketName,
  category,
  defaultInterval = "60",
  compactHeader = false,
  allowFullscreen = true,
}: TradingViewChartWidgetProps) {
  const { languageOption, t } = useLanguage();
  const [interval, setInterval] = useState<ChartInterval>(defaultInterval);
  const [studyPreset, setStudyPreset] = useState<StudyPreset>("clean");
  const [viewMode, setViewMode] = useState<WidgetViewMode>("chart");
  const [isFullscreen, setIsFullscreen] = useState(false);

  const chartHostRef = useRef<HTMLDivElement | null>(null);
  const taHostRef = useRef<HTMLDivElement | null>(null);

  const resolved = useMemo(
    () => resolveTradingViewSymbol(symbol, marketName, category),
    [symbol, marketName, category]
  );

  const activeStudies = useMemo(
    () => STUDY_PRESETS.find((p) => p.id === studyPreset)?.studies ?? [],
    [studyPreset]
  );

  const activeTaInterval = useMemo(
    () =>
      INTERVAL_OPTIONS.find((opt) => opt.value === interval)?.taInterval ?? "1h",
    [interval]
  );

  const toggleFullscreen = useCallback(() => {
    if (!allowFullscreen) return;
    setIsFullscreen((prev) => !prev);
  }, [allowFullscreen]);

  // Lock background page scroll and allow Escape key exit while in full-screen
  useEffect(() => {
    if (!isFullscreen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFullscreen]);

  // Mount official TradingView Advanced Real-Time Chart Widget
  useEffect(() => {
    if (viewMode !== "chart") return;
    const container = chartHostRef.current;
    if (!container) return;

    container.replaceChildren();

    const wrapper = document.createElement("div");
    wrapper.className = "tradingview-widget-container";
    wrapper.style.height = "100%";
    wrapper.style.width = "100%";

    const widgetNode = document.createElement("div");
    widgetNode.className = "tradingview-widget-container__widget";
    widgetNode.style.height = "100%";
    widgetNode.style.width = "100%";
    wrapper.appendChild(widgetNode);

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.async = true;

    const config: Record<string, unknown> = {
      autosize: true,
      symbol: resolved.tvSymbol,
      interval,
      timezone: "Europe/Paris",
      theme: "dark",
      style: "1",
      locale: languageOption.tvLocale,
      backgroundColor: "#05070B",
      gridColor: "rgba(255, 255, 255, 0.05)",
      withdateranges: true,
      hide_side_toolbar: false,
      hide_top_toolbar: false,
      allow_symbol_change: true,
      save_image: true,
      calendar: false,
      details: false,
      hotlist: false,
      support_host: "https://www.tradingview.com",
    };

    if (activeStudies.length > 0) {
      config.studies = activeStudies;
    }

    script.textContent = JSON.stringify(config);
    wrapper.appendChild(script);
    container.appendChild(wrapper);

    return () => {
      container.replaceChildren();
    };
  }, [resolved.tvSymbol, interval, activeStudies, viewMode, languageOption.tvLocale]);

  // Mount official TradingView Technical Analysis Gauge Widget when toggled
  useEffect(() => {
    if (viewMode !== "technicals") return;
    const container = taHostRef.current;
    if (!container) return;

    container.replaceChildren();

    const wrapper = document.createElement("div");
    wrapper.className = "tradingview-widget-container";
    wrapper.style.height = "100%";
    wrapper.style.width = "100%";

    const widgetNode = document.createElement("div");
    widgetNode.className = "tradingview-widget-container__widget";
    widgetNode.style.height = "100%";
    widgetNode.style.width = "100%";
    wrapper.appendChild(widgetNode);

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js";
    script.async = true;

    const config = {
      interval: activeTaInterval,
      width: "100%",
      isTransparent: true,
      height: "100%",
      symbol: resolved.tvSymbol,
      showIntervalTabs: true,
      displayMode: "multiple",
      locale: languageOption.tvLocale,
      colorTheme: "dark",
    };

    script.textContent = JSON.stringify(config);
    wrapper.appendChild(script);
    container.appendChild(wrapper);

    return () => {
      container.replaceChildren();
    };
  }, [resolved.tvSymbol, activeTaInterval, viewMode, languageOption.tvLocale]);

  const tradingViewExternalUrl = `https://${languageOption.tvSubdomain}.tradingview.com/chart/?symbol=${encodeURIComponent(
    resolved.tvSymbol
  )}`;

  const inlineHeightClass =
    viewMode === "technicals" ? "h-[460px]" : "h-[440px] sm:h-[540px]";

  return (
    <section
      aria-label={`Graphique interactif TradingView pour ${symbol}`}
      className={
        isFullscreen
          ? "fixed inset-0 z-[60] w-screen h-[100dvh] bg-[#05070B] flex flex-col overflow-hidden"
          : "bg-[#0B101A] border border-white/10 rounded-xl overflow-hidden"
      }
    >
      {/* Top Analytical Control Bar */}
      <div
        className={`${
          isFullscreen
            ? "px-3 py-2.5 sm:px-5 bg-[#0B101A] border-b border-white/10 shrink-0"
            : `${
                compactHeader ? "px-4 py-3.5 sm:px-5" : "px-5 py-4 sm:px-6"
              } border-b border-white/10`
        } flex flex-col ${isFullscreen ? "gap-2.5" : "gap-3.5"}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <MarketLogo symbol={symbol} name={marketName} size="xs" />
            <div className="min-w-0">
              <h2
                className={`font-display ${
                  isFullscreen ? "text-sm sm:text-base" : "text-base sm:text-lg"
                } font-bold text-white tracking-tight truncate`}
              >
                {t.tradingView.titlePrefix} — {symbol}
              </h2>
              <p className="text-xs text-slate-400 truncate mt-0.5">
                <span className="font-mono text-[#60A5FA]">
                  {resolved.tvSymbol}
                </span>
                <span aria-hidden="true" className="mx-1.5 text-slate-600">
                  ·
                </span>
                <span>{resolved.feedLabel}</span>
                {!isFullscreen && (
                  <>
                    <span aria-hidden="true" className="mx-1.5 text-slate-600">
                      ·
                    </span>
                    <span>{t.tradingView.toolsSubtitle}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Primary Mode Switcher + True Full-Screen Toggle */}
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
            <div
              role="tablist"
              aria-label="Mode d'analyse TradingView"
              className="inline-flex items-center gap-1 p-1 bg-[#05070B] border border-white/10 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "chart"}
                onClick={() => setViewMode("chart")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === "chart"
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <CandlestickChart className="w-3.5 h-3.5 shrink-0" />
                <span>{t.tradingView.tabChart}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "technicals"}
                onClick={() => setViewMode("technicals")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === "technicals"
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Activity className="w-3.5 h-3.5 shrink-0" />
                <span>{t.tradingView.tabSignals}</span>
              </button>
            </div>

            {allowFullscreen && (
              <button
                type="button"
                onClick={toggleFullscreen}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  isFullscreen
                    ? "bg-white text-[#05070B] border-white hover:bg-slate-200"
                    : "bg-[#05070B] text-slate-200 hover:text-white border-white/12 hover:border-[#2563EB]/70"
                }`}
                title={
                  isFullscreen
                    ? t.tradingView.exitFullscreen
                    : t.tradingView.fullscreen
                }
                aria-label={
                  isFullscreen
                    ? t.tradingView.exitFullscreen
                    : t.tradingView.fullscreen
                }
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.tradingView.exitFullscreen}</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.tradingView.fullscreen}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Secondary Controls Row: Timeframe + Indicator Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/6">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Timeframe Selector */}
            <div className="inline-flex items-center gap-1 p-0.5 bg-[#05070B] border border-white/10 rounded-lg">
              {INTERVAL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setInterval(opt.value)}
                  className={`px-2.5 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    interval === opt.value
                      ? "bg-white text-[#05070B]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* 1-Click Indicator Presets (Chart Mode) */}
            {viewMode === "chart" && (
              <div className="inline-flex items-center gap-1 p-0.5 bg-[#05070B] border border-white/10 rounded-lg">
                {STUDY_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setStudyPreset(preset.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      studyPreset === preset.id
                        ? "bg-[#2563EB]/25 text-[#60A5FA]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {preset.id === "clean"
                      ? t.tradingView.presetClean
                      : preset.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isFullscreen && (
              <span className="hidden md:inline text-[11px] font-mono text-slate-500">
                {t.tradingView.escToExit}
              </span>
            )}
            <a
              href={tradingViewExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-[#60A5FA] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.tradingView.openOnTv}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
        </div>
      </div>

      {/* Widget Canvas (Fills 100% remaining viewport height in full-screen without remounting) */}
      <div
        className={`relative w-full bg-[#05070B] ${
          isFullscreen ? "flex-1 min-h-0" : inlineHeightClass
        }`}
      >
        {/* Subtle dark loading backdrop visible while iframe initializes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <p className="text-xs font-mono text-slate-500">
            {t.tradingView.loadingFeed} ({resolved.tvSymbol})…
          </p>
        </div>

        {viewMode === "chart" ? (
          <div ref={chartHostRef} className="relative z-10 w-full h-full" />
        ) : (
          <div
            ref={taHostRef}
            className="relative z-10 w-full h-full p-2 sm:p-4"
          />
        )}
      </div>
    </section>
  );
}
