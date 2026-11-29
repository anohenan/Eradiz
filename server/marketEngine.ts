import { GoogleGenAI, ThinkingLevel } from "@google/genai";

export type MarketCategory =
  | "or-matieres"
  | "forex"
  | "crypto"
  | "indices"
  | "actions";

export type MarketBias = "haussier" | "baissier" | "neutre";
export type VisualTheme = "gold" | "forex" | "crypto" | "commodities" | "macro";

export interface GroundedSource {
  title: string;
  uri: string;
  engine?: string;
}

export interface MarketOverview {
  query: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  indicativePrice: string;
  priceChangeText: string;
  bias: MarketBias;
  volatility: "faible" | "modérée" | "élevée";
  macroSummary: string;
  keyCatalysts: string[];
  updatedAt: string;
  activeEngines?: string[];
  livePriceConfirmed?: boolean;
}

export interface MarketNewsItem {
  id: string;
  title: string;
  summary: string;
  sourceName: string;
  sourceEngine?: string;
  sourceUrl?: string;
  publishedLabel: string;
  publishedAtIso?: string;
  impact: MarketBias;
  impactStrength: "fort" | "modéré" | "faible";
  visualTheme: VisualTheme;
  angle: string;
}

export interface ForecastHorizon {
  horizon: "court-terme" | "moyen-terme" | "long-terme";
  label: string;
  direction: MarketBias;
  confidence: "élevée" | "modérée" | "prudente";
  targetRange: string;
  simpleExplanation: string;
  whatToWatch: string;
}

export interface MarketBeginnerForecast {
  headlineVerdict: string;
  plainSummary: string;
  bullishScenario: {
    title: string;
    trigger: string;
    target: string;
    explanation: string;
  };
  bearishScenario: {
    title: string;
    trigger: string;
    target: string;
    explanation: string;
  };
  keyLevelsExplained: {
    floorPrice: string;
    floorNote: string;
    pivotPrice: string;
    pivotNote: string;
    ceilingPrice: string;
    ceilingNote: string;
  };
  horizons: ForecastHorizon[];
  beginnerActionPlan: string[];
  beginnerMistakes: string[];
  simpleGlossary: Array<{
    term: string;
    meaning: string;
  }>;
}

export interface MarketNewsResult {
  market: MarketOverview;
  forecast: MarketBeginnerForecast;
  news: MarketNewsItem[];
  sources: GroundedSource[];
  cached?: boolean;
}

export interface TradingStrategyPlan {
  levelLabel: string;
  title: string;
  approach: string;
  timeframe: string;
  direction: string;
  entryZone: string;
  stopLoss: string;
  takeProfit1: string;
  takeProfit2: string;
  riskRewardRatio: string;
  maxRiskPerTrade: string;
  indicators: string[];
  steps: string[];
  pitfallsToAvoid: string[];
}

export interface ChartPoint {
  label: string;
  price: number;
  projected?: boolean;
  altPrice?: number;
}

export interface EditorialDossierResult {
  id: string;
  headline: string;
  standfirst: string;
  readTimeMinutes: number;
  publishedLabel: string;
  marketSymbol: string;
  marketName: string;
  marketCategory: MarketCategory;
  bias: MarketBias;
  confidenceContext: string;
  visualTheme: VisualTheme;
  visualCaptionPrimary: string;
  visualCaptionSecondary: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
    highlightMetric?: {
      label: string;
      value: string;
      note: string;
    };
  }>;
  keyFigures: Array<{
    label: string;
    value: string;
    context: string;
  }>;
  chartData: {
    unit: string;
    timeframeLabel: string;
    currentPrice: number;
    support2: number;
    support1: number;
    pivot: number;
    resistance1: number;
    resistance2: number;
    points: ChartPoint[];
    primaryScenarioNote: string;
    alternativeScenarioNote: string;
  };
  strategies: {
    debutant: TradingStrategyPlan;
    intermediaire: TradingStrategyPlan;
    avance: TradingStrategyPlan;
  };
  riskChecklist: string[];
  sources: GroundedSource[];
  disclaimer: string;
  cached?: boolean;
}

interface LiveNewsHeadline {
  title: string;
  link: string;
  pubDateMs: number;
  pubDateLabel: string;
  pubDateIso?: string;
  source: string;
  engine: string;
}

interface LiveSpotQuote {
  price: number;
  formattedPrice: string;
  changeText: string;
  provider: string;
}

interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

// 1-hour TTL so market news and dossiers refresh automatically every hour while manual refresh bypasses cache
const NEWS_CACHE_TTL_MS = 60 * 60 * 1000;
const ARTICLE_CACHE_TTL_MS = 60 * 60 * 1000;
const newsCache = new Map<string, CacheEntry<MarketNewsResult>>();
const articleCache = new Map<string, CacheEntry<EditorialDossierResult>>();

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      "Clé API Gemini manquante côté serveur. Vérifiez votre configuration dans Settings > Secrets."
    ) as Error & { status?: number };
    err.status = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function cleanString(value: unknown, fallback = "", maxLen = 600): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.length > maxLen ? `${trimmed.slice(0, maxLen - 1)}…` : trimmed;
}

function cleanStringArray(value: unknown, maxItems = 6, maxLen = 240): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanString(item, "", maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const normalized = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  if (normalized.length >= 3) return normalized;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatRelativeFrenchTime(timestampMs: number): string {
  if (!Number.isFinite(timestampMs) || timestampMs <= 0) return "Récent";
  const diffMs = Date.now() - timestampMs;
  if (diffMs < 60_000) return "À l'instant";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `Il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Hier";
  if (days <= 7) return `Il y a ${days} j`;
  return new Date(timestampMs).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });
}

function resolveMarketTickers(queryStr: string): {
  yahooTicker?: string;
  binancePair?: string;
  enQuery: string;
  unit: string;
} {
  const q = queryStr.toLowerCase();

  // Cryptomonnaies majeures (Binance Spot + Yahoo Finance)
  if (q.includes("btc") || q.includes("bitcoin")) {
    return { yahooTicker: "BTC-USD", binancePair: "BTCUSDT", enQuery: "Bitcoin BTC price crypto market news", unit: "$" };
  }
  if (q.includes("eth") || q.includes("ethereum")) {
    return { yahooTicker: "ETH-USD", binancePair: "ETHUSDT", enQuery: "Ethereum ETH price crypto news", unit: "$" };
  }
  if (q.includes("sol") || q.includes("solana")) {
    return { yahooTicker: "SOL-USD", binancePair: "SOLUSDT", enQuery: "Solana SOL price crypto news", unit: "$" };
  }
  if (q.includes("xrp") || q.includes("ripple")) {
    return { yahooTicker: "XRP-USD", binancePair: "XRPUSDT", enQuery: "XRP Ripple crypto market news", unit: "$" };
  }
  if (q.includes("bnb")) {
    return { yahooTicker: "BNB-USD", binancePair: "BNBUSDT", enQuery: "BNB crypto market news", unit: "$" };
  }
  if (q.includes("ada") || q.includes("cardano")) {
    return { yahooTicker: "ADA-USD", binancePair: "ADAUSDT", enQuery: "Cardano ADA crypto price news", unit: "$" };
  }
  if (q.includes("avax") || q.includes("avalanche")) {
    return { yahooTicker: "AVAX-USD", binancePair: "AVAXUSDT", enQuery: "Avalanche AVAX crypto price news", unit: "$" };
  }
  if (q.includes("doge") || q.includes("dogecoin")) {
    return { yahooTicker: "DOGE-USD", binancePair: "DOGEUSDT", enQuery: "Dogecoin DOGE crypto price news", unit: "$" };
  }
  if (q.includes("link") || q.includes("chainlink")) {
    return { yahooTicker: "LINK-USD", binancePair: "LINKUSDT", enQuery: "Chainlink LINK crypto price news", unit: "$" };
  }
  if (q.includes("toncoin") || /\bton\b/.test(q)) {
    return { yahooTicker: "TON11419-USD", binancePair: "TONUSDT", enQuery: "Toncoin TON crypto price news", unit: "$" };
  }
  if (q.includes("ltc") || q.includes("litecoin")) {
    return { yahooTicker: "LTC-USD", binancePair: "LTCUSDT", enQuery: "Litecoin LTC crypto price news", unit: "$" };
  }
  if (q.includes("dot") || q.includes("polkadot")) {
    return { yahooTicker: "DOT-USD", binancePair: "DOTUSDT", enQuery: "Polkadot DOT crypto price news", unit: "$" };
  }
  if (/\bsui\b/.test(q)) {
    return { yahooTicker: "SUI20947-USD", binancePair: "SUIUSDT", enQuery: "Sui SUI crypto price news", unit: "$" };
  }

  // Or, Métaux & Matières premières
  if (q.includes("xag") || q.includes("silver") || q.includes("argent")) {
    return { yahooTicker: "SI=F", enQuery: "Silver XAGUSD spot price news", unit: "$/oz" };
  }
  if (q.includes("xpt") || q.includes("platine") || q.includes("platinum")) {
    return { yahooTicker: "PL=F", enQuery: "Platinum XPTUSD price metals market news", unit: "$/oz" };
  }
  if (q.includes("xpd") || q.includes("palladium")) {
    return { yahooTicker: "PA=F", enQuery: "Palladium XPDUSD price metals market news", unit: "$/oz" };
  }
  if (q.includes("copper") || q.includes("cuivre")) {
    return { yahooTicker: "HG=F", enQuery: "Copper price commodities market news", unit: "$/lb" };
  }
  if (q.includes("xau") || q.includes("gold") || /\bor\b/.test(q)) {
    return { yahooTicker: "GC=F", enQuery: "Gold XAUUSD spot price Fed news", unit: "$/oz" };
  }
  if (q.includes("brent")) {
    return { yahooTicker: "BZ=F", enQuery: "Brent Crude Oil OPEC price news", unit: "$/bbl" };
  }
  if (q.includes("wti") || q.includes("pétrole") || q.includes("petrole") || q.includes("oil")) {
    return { yahooTicker: "CL=F", enQuery: "Crude Oil WTI OPEC EIA price news", unit: "$/bbl" };
  }
  if (q.includes("gaz") || q.includes("ngas") || q.includes("natural gas")) {
    return { yahooTicker: "NG=F", enQuery: "Natural gas price energy market news", unit: "$/MMBtu" };
  }
  if (q.includes("coffee") || q.includes("café") || q.includes("cafe")) {
    return { yahooTicker: "KC=F", enQuery: "Coffee Arabica futures price commodities news", unit: "¢/lb" };
  }
  if (q.includes("wheat") || q.includes("blé") || q.includes("ble")) {
    return { yahooTicker: "ZW=F", enQuery: "Wheat futures price commodities news", unit: "¢/bu" };
  }
  if (q.includes("cocoa") || q.includes("cacao")) {
    return { yahooTicker: "CC=F", enQuery: "Cocoa futures price commodities news", unit: "$/t" };
  }

  // Forex — Crosses avant les paires USD pour éviter les collisions
  if (q.includes("eur/gbp") || q.includes("eurgbp")) {
    return { yahooTicker: "EURGBP=X", enQuery: "EUR/GBP Forex ECB Bank of England news", unit: "" };
  }
  if (q.includes("eur/jpy") || q.includes("eurjpy")) {
    return { yahooTicker: "EURJPY=X", enQuery: "EUR/JPY Forex ECB Bank of Japan news", unit: "¥" };
  }
  if (q.includes("gbp/jpy") || q.includes("gbpjpy")) {
    return { yahooTicker: "GBPJPY=X", enQuery: "GBP/JPY Forex Bank of England BoJ news", unit: "¥" };
  }
  if (q.includes("eur/chf") || q.includes("eurchf")) {
    return { yahooTicker: "EURCHF=X", enQuery: "EUR/CHF Forex ECB SNB news", unit: "CHF" };
  }
  if (q.includes("eur/aud") || q.includes("euraud")) {
    return { yahooTicker: "EURAUD=X", enQuery: "EUR/AUD Forex ECB RBA news", unit: "" };
  }
  if (q.includes("aud/jpy") || q.includes("audjpy")) {
    return { yahooTicker: "AUDJPY=X", enQuery: "AUD/JPY Forex RBA BoJ news", unit: "¥" };
  }
  if (q.includes("cad/jpy") || q.includes("cadjpy")) {
    return { yahooTicker: "CADJPY=X", enQuery: "CAD/JPY Forex BoC BoJ oil news", unit: "¥" };
  }
  if (q.includes("eur/usd") || q.includes("eurusd") || (q.includes("euro") && q.includes("dollar"))) {
    return { yahooTicker: "EURUSD=X", enQuery: "EUR/USD Forex ECB Fed news", unit: "" };
  }
  if (q.includes("gbp/usd") || q.includes("gbpusd") || q.includes("livre") || q.includes("sterling")) {
    return { yahooTicker: "GBPUSD=X", enQuery: "GBP/USD Forex Bank of England news", unit: "" };
  }
  if (q.includes("usd/jpy") || q.includes("usdjpy") || q.includes("yen")) {
    return { yahooTicker: "JPY=X", enQuery: "USD/JPY Forex Bank of Japan news", unit: "¥" };
  }
  if (q.includes("usd/chf") || q.includes("usdchf") || q.includes("franc suisse")) {
    return { yahooTicker: "CHF=X", enQuery: "USD/CHF Forex SNB news", unit: "CHF" };
  }
  if (q.includes("aud/usd") || q.includes("audusd") || q.includes("australien")) {
    return { yahooTicker: "AUDUSD=X", enQuery: "AUD/USD Forex RBA Australia news", unit: "" };
  }
  if (q.includes("usd/cad") || q.includes("usdcad") || q.includes("canadien")) {
    return { yahooTicker: "CAD=X", enQuery: "USD/CAD Forex Bank of Canada oil news", unit: "CAD" };
  }
  if (q.includes("nzd/usd") || q.includes("nzdusd") || q.includes("néo-zélandais") || q.includes("neo-zelandais")) {
    return { yahooTicker: "NZDUSD=X", enQuery: "NZD/USD Forex RBNZ news", unit: "" };
  }
  if (q.includes("dxy") || q.includes("dollar")) {
    return { yahooTicker: "DX-Y.NYB", enQuery: "US Dollar Index DXY Federal Reserve news", unit: "pts" };
  }

  // Indices boursiers mondiaux
  if (q.includes("nasdaq") || q.includes("nas100") || q.includes("us100")) {
    return { yahooTicker: "^NDX", enQuery: "Nasdaq 100 tech stocks market news", unit: "pts" };
  }
  if (q.includes("s&p") || q.includes("sp500") || q.includes("spx") || q.includes("us500")) {
    return { yahooTicker: "^GSPC", enQuery: "S&P 500 Wall Street market news", unit: "pts" };
  }
  if (q.includes("dow jones") || q.includes("us30")) {
    return { yahooTicker: "^DJI", enQuery: "Dow Jones Industrial Average Wall Street news", unit: "pts" };
  }
  if (q.includes("russell") || q.includes("us2000")) {
    return { yahooTicker: "^RUT", enQuery: "Russell 2000 US small cap stocks news", unit: "pts" };
  }
  if (q.includes("cac")) {
    return { yahooTicker: "^FCHI", enQuery: "CAC 40 Paris stock market news", unit: "pts" };
  }
  if (q.includes("dax") || q.includes("ger40")) {
    return { yahooTicker: "^GDAXI", enQuery: "DAX 40 Frankfurt German stock index news", unit: "pts" };
  }
  if (q.includes("ftse") || q.includes("uk100")) {
    return { yahooTicker: "^FTSE", enQuery: "FTSE 100 London stock market news", unit: "pts" };
  }
  if (q.includes("nikkei") || q.includes("jp225")) {
    return { yahooTicker: "^N225", enQuery: "Nikkei 225 Tokyo Japan stock market news", unit: "pts" };
  }
  if (q.includes("hang seng") || /\bhsi\b/.test(q)) {
    return { yahooTicker: "^HSI", enQuery: "Hang Seng Index Hong Kong stocks news", unit: "pts" };
  }

  // Actions majeures US & Europe
  if (q.includes("nvda") || q.includes("nvidia")) {
    return { yahooTicker: "NVDA", enQuery: "Nvidia NVDA stock price AI earnings news", unit: "$" };
  }
  if (q.includes("aapl") || q.includes("apple")) {
    return { yahooTicker: "AAPL", enQuery: "Apple AAPL stock price Wall Street news", unit: "$" };
  }
  if (q.includes("tsla") || q.includes("tesla")) {
    return { yahooTicker: "TSLA", enQuery: "Tesla TSLA stock price Wall Street news", unit: "$" };
  }
  if (q.includes("msft") || q.includes("microsoft")) {
    return { yahooTicker: "MSFT", enQuery: "Microsoft MSFT stock price cloud AI news", unit: "$" };
  }
  if (q.includes("amzn") || q.includes("amazon")) {
    return { yahooTicker: "AMZN", enQuery: "Amazon AMZN stock price AWS earnings news", unit: "$" };
  }
  if (q.includes("meta")) {
    return { yahooTicker: "META", enQuery: "Meta Platforms META stock price Wall Street news", unit: "$" };
  }
  if (q.includes("googl") || q.includes("alphabet") || q.includes("google")) {
    return { yahooTicker: "GOOGL", enQuery: "Alphabet GOOGL Google stock price news", unit: "$" };
  }
  if (/\bamd\b/.test(q)) {
    return { yahooTicker: "AMD", enQuery: "AMD stock price semiconductors AI news", unit: "$" };
  }
  if (q.includes("nflx") || q.includes("netflix")) {
    return { yahooTicker: "NFLX", enQuery: "Netflix NFLX stock price Wall Street news", unit: "$" };
  }
  if (q.includes("lvmh")) {
    return { yahooTicker: "MC.PA", enQuery: "LVMH stock price luxury Paris Euronext news", unit: "€" };
  }
  if (q.includes("totalenergies") || /\btte\b/.test(q)) {
    return { yahooTicker: "TTE.PA", enQuery: "TotalEnergies TTE stock price energy Paris news", unit: "€" };
  }
  if (q.includes("airbus")) {
    return { yahooTicker: "AIR.PA", enQuery: "Airbus AIR stock price aerospace Euronext news", unit: "€" };
  }
  if (q.includes("bnp")) {
    return { yahooTicker: "BNP.PA", enQuery: "BNP Paribas stock price banking Euronext news", unit: "€" };
  }

  return { enQuery: `${queryStr} financial market trading news`, unit: "USD" };
}

function parseRssItems(xml: string, engineLabel: string): LiveNewsHeadline[] {
  const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  const results: LiveNewsHeadline[] = [];

  for (const block of itemMatches.slice(0, 8)) {
    const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
    const rawLink = block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "";
    const rawDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? "";
    const rawSource =
      block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ??
      block.match(/<News:Source>([\s\S]*?)<\/News:Source>/)?.[1] ??
      "";

    let title = decodeXmlEntities(rawTitle);
    const source = decodeXmlEntities(rawSource);
    if (source && title.endsWith(` - ${source}`)) {
      title = title.slice(0, -(source.length + 3)).trim();
    }
    const link = decodeXmlEntities(rawLink);
    if (!title || !link.startsWith("http")) continue;

    const parsedMs = rawDate ? Date.parse(decodeXmlEntities(rawDate)) : NaN;
    const pubDateMs = Number.isFinite(parsedMs) ? parsedMs : Date.now() - 3_600_000;

    results.push({
      title,
      link,
      pubDateMs,
      pubDateLabel: formatRelativeFrenchTime(pubDateMs),
      pubDateIso: Number.isFinite(parsedMs) ? new Date(parsedMs).toISOString() : undefined,
      source: source || engineLabel,
      engine: engineLabel,
    });
  }
  return results;
}

async function fetchRssSource(
  url: string,
  engineLabel: string
): Promise<LiveNewsHeadline[]> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; EradizMarkets/2.0)",
        Accept: "application/rss+xml, application/xml, text/xml",
      },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssItems(xml, engineLabel);
  } catch {
    return [];
  }
}

async function fetchLiveSpotQuote(queryStr: string): Promise<LiveSpotQuote | null> {
  const { yahooTicker, binancePair, unit } = resolveMarketTickers(queryStr);

  // 1. Real-time Crypto spot via Binance public 24h ticker
  if (binancePair) {
    try {
      const res = await fetch(
        `https://api.binance.com/api/v3/ticker/24hr?symbol=${binancePair}`,
        { signal: AbortSignal.timeout(3500) }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          lastPrice?: string;
          priceChangePercent?: string;
        };
        const price = Number.parseFloat(data.lastPrice ?? "");
        const pct = Number.parseFloat(data.priceChangePercent ?? "");
        if (Number.isFinite(price) && price > 0) {
          const decimals = price >= 100 ? 0 : price >= 1 ? 2 : 4;
          const formatted = `${price.toLocaleString("fr-FR", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })} $`;
          const sign = Number.isFinite(pct) && pct >= 0 ? "+" : "";
          const changeText = Number.isFinite(pct)
            ? `${sign}${pct.toFixed(2).replace(".", ",")} % (24h)`
            : "En direct";
          return {
            price,
            formattedPrice: formatted,
            changeText,
            provider: "Binance Spot",
          };
        }
      }
    } catch {
      // Fall through to Yahoo Finance
    }
  }

  // 2. Real-time Commodity / Forex / Index / Crypto quote via Yahoo Finance v8 public chart API
  if (yahooTicker) {
    try {
      const res = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooTicker)}?interval=1d&range=5d`,
        {
          headers: { "User-Agent": "Mozilla/5.0" },
          signal: AbortSignal.timeout(4000),
        }
      );
      if (res.ok) {
        const payload = (await res.json()) as {
          chart?: {
            result?: Array<{
              meta?: {
                regularMarketPrice?: number;
                chartPreviousClose?: number;
                previousClose?: number;
              };
            }>;
          };
        };
        const meta = payload?.chart?.result?.[0]?.meta;
        const price = meta?.regularMarketPrice;
        const prev = meta?.previousClose ?? meta?.chartPreviousClose;
        if (typeof price === "number" && Number.isFinite(price) && price > 0) {
          const decimals = price >= 1000 ? 1 : price >= 10 ? 2 : 4;
          const formattedNum = price.toLocaleString("fr-FR", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          });
          const formattedPrice = unit ? `${formattedNum} ${unit}` : formattedNum;
          let changeText = "En direct";
          if (typeof prev === "number" && prev > 0) {
            const pct = ((price - prev) / prev) * 100;
            const sign = pct >= 0 ? "+" : "";
            changeText = `${sign}${pct.toFixed(2).replace(".", ",")} % (séance)`;
          }
          return {
            price,
            formattedPrice,
            changeText,
            provider: "Yahoo Finance",
          };
        }
      }
    } catch {
      // Non-fatal fallback
    }
  }

  return null;
}

async function aggregateMultiEngineNews(queryStr: string): Promise<{
  headlines: LiveNewsHeadline[];
  activeEngines: string[];
}> {
  const { yahooTicker, enQuery } = resolveMarketTickers(queryStr);
  const frSearch = `${queryStr} cours trading marché when:2d`.trim();
  const enSearch = `${enQuery} when:2d`.trim();

  const tasks: Array<Promise<{ engine: string; items: LiveNewsHeadline[] }>> = [
    fetchRssSource(
      `https://news.google.com/rss/search?q=${encodeURIComponent(frSearch)}&hl=fr&gl=FR&ceid=FR:fr`,
      "Google News FR"
    ).then((items) => ({ engine: "Google News FR", items })),
    fetchRssSource(
      `https://news.google.com/rss/search?q=${encodeURIComponent(enSearch)}&hl=en-US&gl=US&ceid=US:en`,
      "Google News International"
    ).then((items) => ({ engine: "Google News Int.", items })),
    fetchRssSource(
      `https://www.bing.com/news/search?q=${encodeURIComponent(`${queryStr} trading bourse`)}&format=rss&mkt=fr-FR`,
      "Bing News"
    ).then((items) => ({ engine: "Bing News", items })),
  ];

  if (yahooTicker) {
    tasks.push(
      fetchRssSource(
        `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${encodeURIComponent(yahooTicker)}&region=US&lang=en-US`,
        "Yahoo Finance"
      ).then((items) => ({ engine: "Yahoo Finance", items }))
    );
  }

  const settled = await Promise.all(tasks);
  const activeEngines: string[] = [];
  const all: LiveNewsHeadline[] = [];

  for (const res of settled) {
    if (res.items.length > 0) {
      activeEngines.push(res.engine);
      all.push(...res.items);
    }
  }

  // Sort strictly by newest publication timestamp first, then deduplicate similar titles
  all.sort((a, b) => b.pubDateMs - a.pubDateMs);

  const seenKeys = new Set<string>();
  const deduped: LiveNewsHeadline[] = [];
  for (const item of all) {
    const key = item.title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 42);
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);
    deduped.push(item);
    if (deduped.length >= 12) break;
  }

  return { headlines: deduped, activeEngines };
}

function normalizeCategory(raw: unknown, queryHint = ""): MarketCategory {
  const s = `${String(raw ?? "")} ${queryHint}`.toLowerCase();
  if (
    s.includes("action") ||
    s.includes("nvda") ||
    s.includes("nvidia") ||
    s.includes("aapl") ||
    s.includes("apple") ||
    s.includes("tsla") ||
    s.includes("tesla") ||
    s.includes("msft") ||
    s.includes("microsoft") ||
    s.includes("amzn") ||
    s.includes("amazon") ||
    s.includes("meta") ||
    s.includes("googl") ||
    s.includes("alphabet") ||
    s.includes("lvmh") ||
    s.includes("totalenergies") ||
    s.includes("airbus") ||
    s.includes("netflix") ||
    s.includes("bnp")
  ) {
    return "actions";
  }
  if (
    s.includes("indice") ||
    s.includes("nasdaq") ||
    s.includes("nas100") ||
    s.includes("s&p") ||
    s.includes("sp500") ||
    s.includes("spx") ||
    s.includes("us30") ||
    s.includes("us2000") ||
    s.includes("russell") ||
    s.includes("cac") ||
    s.includes("dax") ||
    s.includes("ger40") ||
    s.includes("ftse") ||
    s.includes("uk100") ||
    s.includes("nikkei") ||
    s.includes("jp225") ||
    s.includes("hang seng") ||
    s.includes("dow")
  ) {
    return "indices";
  }
  if (
    s.includes("or-matieres") ||
    s.includes("xau") ||
    s.includes("gold") ||
    /\bor\b/.test(s) ||
    s.includes("argent") ||
    s.includes("silver") ||
    s.includes("xag") ||
    s.includes("platine") ||
    s.includes("platinum") ||
    s.includes("xpt") ||
    s.includes("palladium") ||
    s.includes("xpd") ||
    s.includes("pétrole") ||
    s.includes("petrole") ||
    s.includes("wti") ||
    s.includes("brent") ||
    s.includes("gaz") ||
    s.includes("ngas") ||
    s.includes("cuivre") ||
    s.includes("copper") ||
    s.includes("café") ||
    s.includes("coffee") ||
    s.includes("cacao") ||
    s.includes("cocoa") ||
    s.includes("blé") ||
    s.includes("wheat") ||
    s.includes("matière")
  ) {
    return "or-matieres";
  }
  if (
    s.includes("crypto") ||
    s.includes("btc") ||
    s.includes("bitcoin") ||
    s.includes("eth") ||
    s.includes("ethereum") ||
    s.includes("sol") ||
    s.includes("solana") ||
    s.includes("xrp") ||
    s.includes("ripple") ||
    s.includes("bnb") ||
    s.includes("ada") ||
    s.includes("cardano") ||
    s.includes("avax") ||
    s.includes("avalanche") ||
    s.includes("doge") ||
    s.includes("link") ||
    s.includes("chainlink") ||
    s.includes("toncoin") ||
    s.includes("litecoin") ||
    s.includes("polkadot") ||
    /\bsui\b/.test(s)
  ) {
    return "crypto";
  }
  if (
    s.includes("forex") ||
    s.includes("eur") ||
    s.includes("usd") ||
    s.includes("gbp") ||
    s.includes("jpy") ||
    s.includes("chf") ||
    s.includes("aud") ||
    s.includes("cad") ||
    s.includes("nzd") ||
    s.includes("dxy") ||
    s.includes("dollar") ||
    s.includes("devise")
  ) {
    return "forex";
  }
  return "actions";
}

function normalizeBias(raw: unknown): MarketBias {
  const s = String(raw ?? "").toLowerCase();
  if (s.includes("hauss") || s.includes("bull") || s.includes("posit")) {
    return "haussier";
  }
  if (s.includes("baiss") || s.includes("bear") || s.includes("negat")) {
    return "baissier";
  }
  return "neutre";
}

function normalizeVisualTheme(
  raw: unknown,
  category: MarketCategory,
  hint = ""
): VisualTheme {
  const s = `${String(raw ?? "")} ${hint}`.toLowerCase();
  if (s.includes("gold") || s.includes("xau") || /\bor\b/.test(s)) {
    return "gold";
  }
  if (
    s.includes("oil") ||
    s.includes("wti") ||
    s.includes("brent") ||
    s.includes("pétrole") ||
    s.includes("petrole") ||
    s.includes("energy") ||
    s.includes("commodit")
  ) {
    return "commodities";
  }
  if (s.includes("crypto") || category === "crypto") return "crypto";
  if (s.includes("forex") || category === "forex") return "forex";
  if (category === "or-matieres") return "gold";
  return "macro";
}

function extractGroundingSources(response: unknown): GroundedSource[] {
  const r = response as {
    candidates?: Array<{
      groundingMetadata?: {
        groundingChunks?: Array<{
          web?: { uri?: string; title?: string };
        }>;
      };
    }>;
  };
  const chunks = r?.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seen = new Set<string>();
  const sources: GroundedSource[] = [];
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri?.trim();
    const title = chunk?.web?.title?.trim();
    if (!uri || !uri.startsWith("http") || seen.has(uri)) continue;
    seen.add(uri);
    sources.push({
      uri,
      title: title || new URL(uri).hostname.replace(/^www\./, ""),
      engine: "Google Search",
    });
    if (sources.length >= 8) break;
  }
  return sources;
}

function extractJsonObject(rawText: string): Record<string, unknown> {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("Réponse IA non structurée reçue.");
  }
  const slice = candidate.slice(firstBrace, lastBrace + 1);
  return JSON.parse(slice) as Record<string, unknown>;
}

async function generateGroundedJson(
  prompt: string,
  systemInstruction: string,
  liveHeadlines: LiveNewsHeadline[],
  preferFastMultiEngine = true
): Promise<{ parsed: Record<string, unknown>; sources: GroundedSource[] }> {
  const ai = createGeminiClient();

  const liveContextBlock =
    liveHeadlines.length > 0
      ? `\n\nFLUX D'ACTUALITÉS TEMPS RÉEL AGRÉGÉ SUR PLUSIEURS MOTEURS (trié du plus récent au plus ancien — TRADUIS et SYNTHÉTISE ces actualités réelles en français sans inventer de fausses dates) :\n${liveHeadlines
          .map(
            (h, i) =>
              `${i + 1}. [${h.pubDateLabel}] "${h.title}" — Média: ${h.source} | Moteur: ${h.engine} | URL: ${h.link}`
          )
          .join("\n")}`
      : "";

  const enrichedPrompt = `${prompt}${liveContextBlock}`;

  // Fast bounded attempts so mobile & Vercel Serverless Functions never time out (<= 20s total)
  const attempts: Array<{
    model: string;
    thinkingLevel: ThinkingLevel;
    useGoogleSearch: boolean;
    timeoutMs: number;
  }> =
    preferFastMultiEngine && liveHeadlines.length >= 2
      ? [
          {
            model: "gemini-3.1-flash-lite",
            thinkingLevel: ThinkingLevel.MINIMAL,
            useGoogleSearch: false,
            timeoutMs: 8500,
          },
          {
            model: "gemini-4-hydrogen",
            thinkingLevel: ThinkingLevel.LOW,
            useGoogleSearch: false,
            timeoutMs: 10500,
          },
        ]
      : [
          {
            model: "gemini-4-hydrogen",
            thinkingLevel: ThinkingLevel.LOW,
            useGoogleSearch: true,
            timeoutMs: 11000,
          },
          {
            model: "gemini-3.1-flash-lite",
            thinkingLevel: ThinkingLevel.MINIMAL,
            useGoogleSearch: false,
            timeoutMs: 9000,
          },
        ];

  let lastError: unknown = null;

  for (const attempt of attempts) {
    try {
      const config: Record<string, unknown> = {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: attempt.thinkingLevel,
        },
      };

      if (attempt.useGoogleSearch) {
        config.tools = [{ googleSearch: {} }];
      } else {
        config.responseMimeType = "application/json";
      }

      const response = await Promise.race([
        ai.models.generateContent({
          model: attempt.model,
          contents: enrichedPrompt,
          config,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error(`TIMEOUT_${attempt.model}`)),
            attempt.timeoutMs
          )
        ),
      ]);

      const text = response.text ?? "";
      if (!text.trim()) {
        throw new Error(`EMPTY_RESPONSE_${attempt.model}`);
      }
      const parsed = extractJsonObject(text);
      const googleSources = extractGroundingSources(response);
      const multiEngineSources: GroundedSource[] = liveHeadlines.map((h) => ({
        title: `${h.source} — ${h.title.slice(0, 65)}`,
        uri: h.link,
        engine: h.engine,
      }));
      const mergedSources: GroundedSource[] = [];
      const seenUris = new Set<string>();
      for (const s of [...googleSources, ...multiEngineSources]) {
        if (!s.uri || seenUris.has(s.uri)) continue;
        seenUris.add(s.uri);
        mergedSources.push(s);
        if (mergedSources.length >= 10) break;
      }

      return { parsed, sources: mergedSources };
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(
        `[marketEngine] Attempt ${attempt.model} (search=${attempt.useGoogleSearch}) failed:`,
        msg.slice(0, 240)
      );
      const isAuth =
        msg.includes("403") ||
        msg.includes("PERMISSION_DENIED") ||
        msg.includes("API_KEY_INVALID");
      if (isAuth) {
        const authErr = new Error(
          "Clé API Gemini invalide ou refusée. Vérifiez votre clé dans Settings > Secrets."
        ) as Error & { status?: number };
        authErr.status = 403;
        throw authErr;
      }
    }
  }

  const msg = lastError instanceof Error ? lastError.message : String(lastError);
  const finalErr = new Error(
    msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")
      ? "Limite temporaire de requêtes IA atteinte. Patientez quelques secondes et réessayez."
      : "Impossible de récupérer les actualités de marché en direct pour le moment. Réessayez dans un instant."
  ) as Error & { status?: number };
  finalErr.status = msg.includes("429") ? 429 : 503;
  throw finalErr;
}

export async function fetchMarketNews(params: {
  query: string;
  category?: string;
  forceRefresh?: boolean;
}): Promise<MarketNewsResult> {
  const query = cleanString(params.query, "", 120);
  if (!query || query.length < 2) {
    const err = new Error(
      "Veuillez saisir le nom ou le symbole d'un marché (ex. Or, EUR/USD, Bitcoin)."
    ) as Error & { status?: number };
    err.status = 400;
    throw err;
  }

  const cacheKey = query.toLowerCase();
  if (!params.forceRefresh) {
    const hit = newsCache.get(cacheKey);
    if (hit && hit.expiresAt > Date.now()) {
      return { ...hit.value, cached: true };
    }
  }

  const nowIso = new Date().toISOString();

  // Fetch multi-engine live news + live spot quote simultaneously!
  const [{ headlines, activeEngines }, spotQuote] = await Promise.all([
    aggregateMultiEngineNews(query),
    fetchLiveSpotQuote(query),
  ]);

  const spotContext = spotQuote
    ? `COURS EN DIRECT CONFIRMÉ (${spotQuote.provider}) : ${spotQuote.formattedPrice} | Variation : ${spotQuote.changeText}`
    : "Estime le cours indicatif le plus récent mentionné dans les actualités.";

  const systemInstruction = `Tu es le rédacteur en chef marchés financiers temps réel d'Eradiz.
Tu reçois des dépêches réelles fraîchement agrégées depuis plusieurs moteurs d'actualités (Google News FR, Google News International, Bing News, Yahoo Finance) et tu réponds EXCLUSIVEMENT avec un objet JSON valide en français (aucun texte avant ou après le JSON).
Conserve fidèlement les titres réels (traduits en français naturel si la dépêche est en anglais), les médias sources exacts, les horodatages relatifs fournis et les URLs exactes. Ne promets jamais de gains garantis.`;

  const prompt = `Horodatage exact : ${nowIso}.
Marché recherché : "${query}"${params.category ? ` (catégorie : ${params.category})` : ""}.
${spotContext}

Retourne STRICTEMENT ce JSON valide :
{
  "market": {
    "symbol": "Symbole standard court ex: XAU/USD, EUR/USD, BTC/USD, ETH/USD, SOL/USD, DXY, WTI",
    "name": "Nom complet en français ex: Bitcoin (BTC/USD) ou Or (Spot Gold)",
    "category": "or-matieres | forex | crypto | indices | actions",
    "indicativePrice": "${spotQuote ? spotQuote.formattedPrice : "Dernier prix observé avec unité"}",
    "priceChangeText": "${spotQuote ? spotQuote.changeText : "Variation récente observée"}",
    "bias": "haussier | baissier | neutre",
    "volatility": "faible | modérée | élevée",
    "macroSummary": "Synthèse macroéconomique claire de 2 à 3 phrases en français résumant les faits les plus récents.",
    "keyCatalysts": ["Catalyseur 1 court", "Catalyseur 2 court", "Catalyseur 3 court"]
  },
  "forecast": {
    "headlineVerdict": "Phrase claire et directe pour un débutant résumant la tendance attendue sur ce marché (sans jargon)",
    "plainSummary": "Explication pédagogique de 2 à 3 phrases avec des mots simples expliquant pourquoi le prix bouge ainsi et ce que cela signifie pour quelqu'un qui débute.",
    "bullishScenario": {
      "title": "Si le marché monte (Scénario positif)",
      "trigger": "Condition simple avec prix concret (ex: Si le prix passe et reste au-dessus de ...)",
      "target": "Zone de prix réaliste visée",
      "explanation": "Explication simple de 2 phrases sur ce qui confirmerait une poursuite de la hausse."
    },
    "bearishScenario": {
      "title": "Si le marché baisse (Scénario de prudence)",
      "trigger": "Condition simple avec prix concret (ex: Si le prix casse sous ...)",
      "target": "Zone de repli réaliste à surveiller",
      "explanation": "Explication simple de 2 phrases sur ce qui signalerait un essoufflement ou une correction."
    },
    "keyLevelsExplained": {
      "floorPrice": "Prix du plancher (support) cohérent avec le cours actuel",
      "floorNote": "1 phrase simple expliquant ce que représente ce plancher pour un débutant.",
      "pivotPrice": "Prix d'équilibre (pivot) proche du cours actuel",
      "pivotNote": "1 phrase simple expliquant le rôle de cette ligne d'équilibre.",
      "ceilingPrice": "Prix du plafond (résistance) cohérent avec le cours actuel",
      "ceilingNote": "1 phrase simple expliquant ce qui se passe si le prix atteint ce plafond."
    },
    "horizons": [
      {
        "horizon": "court-terme",
        "label": "Court terme (24h – 7 jours)",
        "direction": "haussier | baissier | neutre",
        "confidence": "élevée | modérée | prudente",
        "targetRange": "Fourchette de prix réaliste à 7 jours",
        "simpleExplanation": "Explication simple en 2 phrases des mouvements attendus cette semaine.",
        "whatToWatch": "Signal concret à surveiller cette semaine."
      },
      {
        "horizon": "moyen-terme",
        "label": "Moyen terme (1 – 4 semaines)",
        "direction": "haussier | baissier | neutre",
        "confidence": "élevée | modérée | prudente",
        "targetRange": "Fourchette de prix réaliste sur le mois",
        "simpleExplanation": "Explication simple en 2 phrases de la trajectoire sur les prochaines semaines.",
        "whatToWatch": "Catalyseur majeur à surveiller ce mois-ci."
      },
      {
        "horizon": "long-terme",
        "label": "Long terme (1 – 3 mois)",
        "direction": "haussier | baissier | neutre",
        "confidence": "élevée | modérée | prudente",
        "targetRange": "Fourchette de prix réaliste sur le trimestre",
        "simpleExplanation": "Explication simple en 2 phrases de la tendance de fond sur le trimestre.",
        "whatToWatch": "Facteur économique de fond qui dictera la suite."
      }
    ],
    "beginnerActionPlan": [
      "Conseil pratique 1 très clair pour un débutant",
      "Conseil pratique 2 sur la patience et l'observation",
      "Conseil pratique 3 sur la protection (Stop-Loss / petite taille)",
      "Conseil pratique 4 sur le suivi de l'actualité"
    ],
    "beginnerMistakes": [
      "Erreur classique 1 à éviter sur cet actif",
      "Erreur classique 2 (ex: acheter après une forte hausse)",
      "Erreur classique 3 (ex: risquer trop sur une seule position)"
    ],
    "simpleGlossary": [
      { "term": "Plancher (Support)", "meaning": "Explication en 1 phrase simple adaptée à cet actif" },
      { "term": "Plafond (Résistance)", "meaning": "Explication en 1 phrase simple adaptée à cet actif" },
      { "term": "Stop-Loss (Filet de sécurité)", "meaning": "Explication en 1 phrase simple adaptée à cet actif" }
    ]
  },
  "news": [
    {
      "id": "slug-court-1",
      "title": "Titre journalistique précis en français basé sur la dépêche réelle",
      "summary": "Résumé concret de 2 phrases sur cette actualité et son effet sur le marché.",
      "sourceName": "Nom exact du média (ex: Reuters, CoinDesk, Investing, Les Echos, Yahoo Finance)",
      "sourceEngine": "Moteur source (ex: Google News FR, Google News Int., Bing News, Yahoo Finance)",
      "sourceUrl": "URL exacte fournie dans la liste ci-dessous",
      "publishedLabel": "Horodatage exact fourni (ex: Il y a 22 min, Il y a 2 h)",
      "impact": "haussier | baissier | neutre",
      "impactStrength": "fort | modéré | faible",
      "visualTheme": "gold | forex | crypto | commodities | macro",
      "angle": "Angle stratégique court (1 phrase)"
    }
  ]
}

Sélectionne les 6 actualités les plus fraîches et les plus pertinentes pour "${query}", classées de la plus récente à la plus ancienne. Les prévisions doivent être 100% compréhensibles par un vrai débutant et toujours cohérentes avec le cours actuel.`;

  let parsed: Record<string, unknown> = {};
  let sources: GroundedSource[] = [];
  let usedLiveFallback = false;

  try {
    const aiOutput = await generateGroundedJson(
      prompt,
      systemInstruction,
      headlines,
      true
    );
    parsed = aiOutput.parsed;
    sources = aiOutput.sources;
  } catch (err) {
    // Graceful degradation: never throw away real-time multi-engine RSS news & live spot prices
    // when Gemini hits a temporary 429 rate limit, timeout, or missing key on external deployments.
    if (headlines.length === 0 && !spotQuote) {
      throw err;
    }
    usedLiveFallback = true;
    console.warn(
      "[fetchMarketNews] Falling back to direct multi-engine live RSS + spot feed:",
      err instanceof Error ? err.message : String(err)
    );
    sources = headlines.slice(0, 10).map((h) => ({
      title: `${h.source} — ${h.title.slice(0, 65)}`,
      uri: h.link,
      engine: h.engine,
    }));
  }

  const rawMarket = (parsed.market as Record<string, unknown>) ?? {};
  const category = normalizeCategory(
    rawMarket.category ?? params.category,
    `${query} ${String(rawMarket.symbol ?? "")} ${String(rawMarket.name ?? "")}`
  );

  // Infer a clean symbol/name when operating in direct live-feed fallback mode
  const inferSymbolFromQuery = (qStr: string): { sym: string; label: string } => {
    const low = qStr.toLowerCase();
    if (low.includes("xau") || low.includes("or ") || low === "or" || low.includes("gold"))
      return { sym: "XAU/USD", label: "Or (Spot Gold)" };
    if (low.includes("xag") || low.includes("argent") || low.includes("silver"))
      return { sym: "XAG/USD", label: "Argent (Silver)" };
    if (low.includes("wti") || low.includes("pétrole") || low.includes("petrole") || low.includes("oil"))
      return { sym: "WTI", label: "Pétrole Brut WTI" };
    if (low.includes("brent")) return { sym: "BRENT", label: "Pétrole Brent" };
    if (low.includes("btc") || low.includes("bitcoin"))
      return { sym: "BTC/USD", label: "Bitcoin (BTC/USD)" };
    if (low.includes("eth") || low.includes("ethereum"))
      return { sym: "ETH/USD", label: "Ethereum (ETH/USD)" };
    if (low.includes("sol") || low.includes("solana"))
      return { sym: "SOL/USD", label: "Solana (SOL/USD)" };
    if (low.includes("eur/usd") || low.includes("eurusd"))
      return { sym: "EUR/USD", label: "Euro / Dollar US" };
    if (low.includes("gbp/usd") || low.includes("gbpusd"))
      return { sym: "GBP/USD", label: "Livre / Dollar US" };
    if (low.includes("usd/jpy") || low.includes("usdjpy"))
      return { sym: "USD/JPY", label: "Dollar US / Yen" };
    if (low.includes("nasdaq") || low.includes("nas100"))
      return { sym: "NAS100", label: "Nasdaq 100" };
    if (low.includes("s&p") || low.includes("sp500") || low.includes("spx"))
      return { sym: "SPX500", label: "S&P 500" };
    if (low.includes("cac")) return { sym: "CAC40", label: "CAC 40" };
    if (low.includes("dax") || low.includes("ger40"))
      return { sym: "GER40", label: "DAX 40" };
    if (low.includes("nvda") || low.includes("nvidia"))
      return { sym: "NVDA", label: "Nvidia Corp." };
    if (low.includes("aapl") || low.includes("apple"))
      return { sym: "AAPL", label: "Apple Inc." };
    if (low.includes("tsla") || low.includes("tesla"))
      return { sym: "TSLA", label: "Tesla Inc." };
    const token = qStr.split(/\s+/)[0]?.toUpperCase().slice(0, 12) || "MARKET";
    return { sym: token, label: qStr.slice(0, 48) };
  };

  const inferred = inferSymbolFromQuery(query);
  const symbol = cleanString(rawMarket.symbol, inferred.sym, 32);
  const name = cleanString(rawMarket.name, inferred.label, 100);
  const rawVol = cleanString(rawMarket.volatility, "modérée", 24).toLowerCase();
  const volatility: "faible" | "modérée" | "élevée" = rawVol.includes("élev")
    ? "élevée"
    : rawVol.includes("faib")
      ? "faible"
      : "modérée";

  const inferredBiasFromSpot: MarketBias =
    spotQuote?.changeText.startsWith("+")
      ? "haussier"
      : spotQuote?.changeText.startsWith("-")
        ? "baissier"
        : "neutre";

  const inferredCatalysts =
    headlines.length > 0
      ? headlines.slice(0, 3).map((h) => h.title.slice(0, 95))
      : ["Flux macroéconomiques et séances internationales"];

  const market: MarketOverview = {
    query,
    symbol,
    name,
    category,
    indicativePrice: spotQuote
      ? spotQuote.formattedPrice
      : cleanString(rawMarket.indicativePrice, "Cours indicatif selon marché", 60),
    priceChangeText: spotQuote
      ? spotQuote.changeText
      : cleanString(rawMarket.priceChangeText, "Séance active", 48),
    bias: rawMarket.bias ? normalizeBias(rawMarket.bias) : inferredBiasFromSpot,
    volatility,
    macroSummary: cleanString(
      rawMarket.macroSummary,
      spotQuote
        ? `${name} (${symbol}) évolue actuellement autour de ${spotQuote.formattedPrice} (${spotQuote.changeText}). Les dépêches agrégées en temps réel ci-dessous reflètent les derniers catalyseurs suivis par les marchés.`
        : `Suivi multi-sources en direct des derniers catalyseurs influençant ${name} (${symbol}).`,
      600
    ),
    keyCatalysts:
      cleanStringArray(rawMarket.keyCatalysts, 4, 140).length > 0
        ? cleanStringArray(rawMarket.keyCatalysts, 4, 140)
        : inferredCatalysts,
    updatedAt: nowIso,
    activeEngines: activeEngines.length > 0 ? activeEngines : ["Veille Marchés"],
    livePriceConfirmed: Boolean(spotQuote),
  };

  const inferHeadlineImpact = (headlineText: string): MarketBias => {
    const low = headlineText.toLowerCase();
    if (
      /(hausse|grimpe|record|rally|surge|soars|gains|jumps|bullish|rebond|monte|soutenu|achats)/.test(
        low
      )
    ) {
      return "haussier";
    }
    if (
      /(baisse|chute|recul|plonge|drops|falls|slumps|bearish|selloff|pression|repli|craint)/.test(
        low
      )
    ) {
      return "baissier";
    }
    return inferredBiasFromSpot;
  };

  const rawNews = Array.isArray(parsed.news) ? parsed.news : [];
  let news: MarketNewsItem[] = rawNews
    .slice(0, 6)
    .map((entry, idx) => {
      const item = (entry ?? {}) as Record<string, unknown>;
      const matchedHeadline = headlines[idx];
      const title = cleanString(
        item.title,
        matchedHeadline?.title ?? `Point de marché ${symbol} #${idx + 1}`,
        200
      );
      const rawStrength = cleanString(
        item.impactStrength,
        "modéré",
        20
      ).toLowerCase();
      const impactStrength: "fort" | "modéré" | "faible" = rawStrength.includes(
        "fort"
      )
        ? "fort"
        : rawStrength.includes("faib")
          ? "faible"
          : "modéré";
      const explicitUrl = cleanString(item.sourceUrl, "", 400);
      const fallbackSource = sources[idx % Math.max(sources.length, 1)];

      return {
        id: sanitizeId(
          cleanString(item.id, `${symbol}-${idx + 1}-${title.slice(0, 24)}`, 80),
          `news-${idx + 1}`
        ),
        title,
        summary: cleanString(
          item.summary,
          "Analyse des derniers mouvements de prix et de la réaction des investisseurs.",
          420
        ),
        sourceName: cleanString(
          item.sourceName,
          matchedHeadline?.source ?? fallbackSource?.title ?? "Veille Marchés",
          60
        ),
        sourceEngine: cleanString(
          item.sourceEngine,
          matchedHeadline?.engine ?? activeEngines[0] ?? "Veille Web",
          40
        ),
        sourceUrl: explicitUrl.startsWith("http")
          ? explicitUrl
          : matchedHeadline?.link ?? fallbackSource?.uri,
        publishedLabel: cleanString(
          item.publishedLabel,
          matchedHeadline?.pubDateLabel ?? "Récent",
          40
        ),
        publishedAtIso: matchedHeadline?.pubDateIso,
        impact: normalizeBias(item.impact),
        impactStrength,
        visualTheme: normalizeVisualTheme(item.visualTheme, category, title),
        angle: cleanString(
          item.angle,
          "Impact technique et stratégies d'intervention par profil.",
          180
        ),
      };
    })
    .filter((item) => Boolean(item.title));

  if (news.length === 0 && headlines.length > 0) {
    news = headlines.slice(0, 6).map((h, idx) => {
      const impact = inferHeadlineImpact(h.title);
      return {
        id: sanitizeId(`${symbol}-${idx + 1}-${h.title.slice(0, 28)}`, `news-${idx + 1}`),
        title: cleanString(h.title, `Actualité ${symbol} #${idx + 1}`, 200),
        summary: `Dépêche publiée par ${h.source} (${h.pubDateLabel}) concernant la dynamique actuelle de ${name} (${symbol}). Cliquez pour ouvrir le dossier technique et les scénarios de trading.`,
        sourceName: cleanString(h.source, "Veille Marchés", 60),
        sourceEngine: cleanString(h.engine, "Veille Web", 40),
        sourceUrl: h.link,
        publishedLabel: h.pubDateLabel,
        publishedAtIso: h.pubDateIso,
        impact,
        impactStrength: idx < 2 ? "fort" : "modéré",
        visualTheme: normalizeVisualTheme("", category, h.title),
        angle: `Lecture des niveaux clés et plan de gestion du risque sur ${symbol}.`,
      };
    });
  }

  if (news.length === 0) {
    const err = new Error(
      "Aucune actualité récente structurée n'a pu être extraite pour ce marché. Essayez un autre libellé."
    ) as Error & { status?: number };
    err.status = 502;
    throw err;
  }

  const forecast = normalizeBeginnerForecast(
    parsed.forecast,
    market,
    spotQuote,
    resolveMarketTickers(query).unit
  );

  const result: MarketNewsResult = {
    market,
    forecast,
    news,
    sources,
  };

  newsCache.set(cacheKey, {
    expiresAt: Date.now() + (usedLiveFallback ? 2 * 60 * 1000 : NEWS_CACHE_TTL_MS),
    value: result,
  });

  return result;
}

function formatForecastPrice(price: number, unit: string): string {
  const decimals = price >= 1000 ? 0 : price >= 10 ? 2 : 4;
  const formatted = price.toLocaleString("fr-FR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return unit ? `${formatted} ${unit}` : formatted;
}

function normalizeBeginnerForecast(
  raw: unknown,
  market: MarketOverview,
  spotQuote: LiveSpotQuote | null,
  unit: string
): MarketBeginnerForecast {
  const obj = (raw ?? {}) as Record<string, unknown>;
  const basePrice =
    spotQuote?.price ??
    toSafeNumber(
      market.indicativePrice,
      buildFallbackBasePrice(market.symbol, market.category)
    );

  // Realistic volatility amplitude by asset class
  const stepShort =
    market.category === "forex"
      ? 0.007
      : market.category === "crypto"
        ? 0.045
        : market.category === "actions"
          ? 0.028
          : 0.015;
  const stepMid = stepShort * 2.1;
  const stepLong = stepShort * 3.8;

  const floorVal = basePrice * (1 - stepShort * 1.15);
  const ceilingVal = basePrice * (1 + stepShort * 1.15);
  const bullTargetVal = basePrice * (1 + stepMid);
  const bearTargetVal = basePrice * (1 - stepMid);

  const fFloor = formatForecastPrice(floorVal, unit);
  const fPivot = formatForecastPrice(basePrice, unit);
  const fCeiling = formatForecastPrice(ceilingVal, unit);
  const fBullTarget = formatForecastPrice(bullTargetVal, unit);
  const fBearTarget = formatForecastPrice(bearTargetVal, unit);

  const biasText =
    market.bias === "haussier"
      ? "plutôt orienté à la hausse"
      : market.bias === "baissier"
        ? "plutôt sous pression à la baisse"
        : "en phase d'attente et d'équilibre";

  const mainCatalyst =
    market.keyCatalysts[0] || "les annonces économiques internationales";

  const categoryDriverHint =
    market.category === "or-matieres"
      ? "les décisions sur les taux d'intérêt, la force du dollar et la demande de valeur refuge"
      : market.category === "forex"
        ? "les écarts de taux entre banques centrales (Fed, BCE, BoJ) et les chiffres d'inflation"
        : market.category === "crypto"
          ? "l'appétit mondial pour le risque, les flux institutionnels et les volumes d'échange"
          : market.category === "indices"
            ? "la santé économique globale, les taux obligataires et les résultats des grandes entreprises"
            : "les résultats financiers de l'entreprise, ses perspectives de croissance et l'humeur générale de la Bourse";

  const rawBull = (obj.bullishScenario as Record<string, unknown>) ?? {};
  const rawBear = (obj.bearishScenario as Record<string, unknown>) ?? {};
  const rawLevels = (obj.keyLevelsExplained as Record<string, unknown>) ?? {};

  const defaultHorizons: ForecastHorizon[] = [
    {
      horizon: "court-terme",
      label: "Court terme (24h – 7 jours)",
      direction: market.bias,
      confidence: market.volatility === "élevée" ? "prudente" : "modérée",
      targetRange:
        market.bias === "haussier"
          ? `${fPivot} – ${fCeiling}`
          : market.bias === "baissier"
            ? `${fFloor} – ${fPivot}`
            : `${fFloor} – ${fCeiling}`,
      simpleExplanation: `Sur les prochains jours, ${market.name} (${market.symbol}) reste ${biasText} autour de ${fPivot}. Les mouvements rapides dépendront surtout de la réaction du marché face à ${mainCatalyst}.`,
      whatToWatch: `Observez si le prix réussit à se maintenir au-dessus du plancher ${fFloor} ou s'il franchit le plafond ${fCeiling}.`,
    },
    {
      horizon: "moyen-terme",
      label: "Moyen terme (1 – 4 semaines)",
      direction: market.bias,
      confidence: "modérée",
      targetRange:
        market.bias === "haussier"
          ? `${fCeiling} – ${fBullTarget}`
          : market.bias === "baissier"
            ? `${fBearTarget} – ${fFloor}`
            : `${formatForecastPrice(basePrice * (1 - stepMid * 0.75), unit)} – ${formatForecastPrice(basePrice * (1 + stepMid * 0.75), unit)}`,
      simpleExplanation: `À l'échelle de quelques semaines, la tendance sera guidée par ${categoryDriverHint}. Pour un débutant, il vaut mieux attendre une sortie franche entre ${fFloor} et ${fCeiling} plutôt que de deviner le milieu du mouvement.`,
      whatToWatch: `Les grandes publications économiques mensuelles et la confirmation de la tendance sur le graphique journalier.`,
    },
    {
      horizon: "long-terme",
      label: "Long terme (1 – 3 mois)",
      direction: market.bias === "baissier" ? "neutre" : market.bias,
      confidence: "prudente",
      targetRange: `${formatForecastPrice(basePrice * (1 - stepLong * 0.6), unit)} – ${formatForecastPrice(basePrice * (1 + stepLong), unit)}`,
      simpleExplanation: `Sur un trimestre, les petites secousses quotidiennes comptent moins que la grande direction de fond. ${market.name} offre généralement ses meilleurs points d'entrée lorsque le prix revient calmement tester une zone de plancher solide.`,
      whatToWatch: `L'évolution durable de ${categoryDriverHint} et la capacité du cours à inscrire des creux de plus en plus hauts.`,
    },
  ];

  const rawHorizons = Array.isArray(obj.horizons) ? obj.horizons : [];
  const horizons: ForecastHorizon[] = defaultHorizons.map((fallbackH, idx) => {
    const h = (rawHorizons[idx] ?? {}) as Record<string, unknown>;
    const rawConf = cleanString(h.confidence, fallbackH.confidence, 24).toLowerCase();
    const confidence: "élevée" | "modérée" | "prudente" = rawConf.includes("élev")
      ? "élevée"
      : rawConf.includes("prud")
        ? "prudente"
        : "modérée";
    return {
      horizon: fallbackH.horizon,
      label: cleanString(h.label, fallbackH.label, 60),
      direction: h.direction ? normalizeBias(h.direction) : fallbackH.direction,
      confidence,
      targetRange: cleanString(h.targetRange, fallbackH.targetRange, 90),
      simpleExplanation: cleanString(
        h.simpleExplanation,
        fallbackH.simpleExplanation,
        360
      ),
      whatToWatch: cleanString(h.whatToWatch, fallbackH.whatToWatch, 220),
    };
  });

  const defaultActionPlan = [
    `Commencez par regarder le graphique ${market.symbol} en vue journalière (1D) pour voir la direction globale sans vous laisser piéger par les variations à la minute.`,
    `Repérez nos deux lignes clés : le plancher vers ${fFloor} et le plafond vers ${fCeiling}. Ne vous précipitez jamais quand le prix est en plein milieu.`,
    `Avant d'ouvrir une position, décidez à l'avance où placer votre filet de sécurité (Stop-Loss) pour ne jamais risquer plus de 1 % de votre capital.`,
    `Évitez d'entrer juste avant une grande annonce économique (inflation, banque centrale ou résultats) lorsque la volatilité est ${market.volatility}.`,
  ];

  const defaultMistakes = [
    `Acheter dans la panique après une très forte hausse par peur de rater le train (« FOMO »).`,
    `Oublier de placer un Stop-Loss en espérant que le cours de ${market.symbol} finira toujours par remonter.`,
    `Utiliser un effet de levier trop élevé sur un actif dont la volatilité est ${market.volatility}.`,
  ];

  const defaultGlossary = [
    {
      term: `Plancher / Support (${fFloor})`,
      meaning: `Zone de prix où les acheteurs reviennent souvent défendre ${market.symbol}, ce qui peut freiner une baisse.`,
    },
    {
      term: `Plafond / Résistance (${fCeiling})`,
      meaning: `Zone de prix où les vendeurs prennent souvent leurs bénéfices ; la dépasser durablement est un signal positif.`,
    },
    {
      term: "Stop-Loss (Filet de sécurité)",
      meaning: `Ordre automatique qui coupe une position à un prix fixé d'avance pour limiter une perte si le scénario ne se réalise pas.`,
    },
  ];

  const rawGlossary = Array.isArray(obj.simpleGlossary)
    ? obj.simpleGlossary
        .map((entry) => {
          const g = (entry ?? {}) as Record<string, unknown>;
          const term = cleanString(g.term, "", 70);
          const meaning = cleanString(g.meaning, "", 220);
          return term && meaning ? { term, meaning } : null;
        })
        .filter((x): x is { term: string; meaning: string } => Boolean(x))
        .slice(0, 4)
    : [];

  const parsedPlan = cleanStringArray(obj.beginnerActionPlan, 4, 240);
  const parsedMistakes = cleanStringArray(obj.beginnerMistakes, 3, 220);

  return {
    headlineVerdict: cleanString(
      obj.headlineVerdict,
      `${market.name} (${market.symbol}) est actuellement ${biasText} autour de ${fPivot}, avec une volatilité ${market.volatility}.`,
      220
    ),
    plainSummary: cleanString(
      obj.plainSummary,
      `En termes simples, ${market.name} réagit en ce moment à ${categoryDriverHint}. Si vous débutez, retenez surtout deux repères visuels sur le graphique : tant que le prix reste au-dessus du plancher (${fFloor}), les acheteurs gardent un appui ; au-dessus du plafond (${fCeiling}), la dynamique haussière s'accélère.`,
      480
    ),
    bullishScenario: {
      title: cleanString(
        rawBull.title,
        "Si le marché monte (Scénario positif)",
        90
      ),
      trigger: cleanString(
        rawBull.trigger,
        `Si le cours dépasse et reste au-dessus du plafond ${fCeiling}`,
        160
      ),
      target: cleanString(rawBull.target, fBullTarget, 80),
      explanation: cleanString(
        rawBull.explanation,
        `Un passage durable au-dessus de ${fCeiling} montrerait que les acheteurs reprennent clairement l'avantage sur ${market.symbol}, ouvrant la voie vers ${fBullTarget}.`,
        320
      ),
    },
    bearishScenario: {
      title: cleanString(
        rawBear.title,
        "Si le marché baisse (Scénario de prudence)",
        90
      ),
      trigger: cleanString(
        rawBear.trigger,
        `Si le cours passe durablement sous le plancher ${fFloor}`,
        160
      ),
      target: cleanString(rawBear.target, fBearTarget, 80),
      explanation: cleanString(
        rawBear.explanation,
        `Si le plancher ${fFloor} cède, les vendeurs pourraient pousser ${market.symbol} vers ${fBearTarget}. Pour un débutant, mieux vaut rester patient et attendre une stabilisation avant d'agir.`,
        320
      ),
    },
    keyLevelsExplained: {
      floorPrice: cleanString(rawLevels.floorPrice, fFloor, 60),
      floorNote: cleanString(
        rawLevels.floorNote,
        "Zone où les acheteurs ont tendance à freiner les baisses.",
        180
      ),
      pivotPrice: cleanString(rawLevels.pivotPrice, fPivot, 60),
      pivotNote: cleanString(
        rawLevels.pivotNote,
        "Ligne d'équilibre actuelle entre acheteurs et vendeurs.",
        180
      ),
      ceilingPrice: cleanString(rawLevels.ceilingPrice, fCeiling, 60),
      ceilingNote: cleanString(
        rawLevels.ceilingNote,
        "Zone à franchir pour confirmer une nouvelle accélération haussière.",
        180
      ),
    },
    horizons,
    beginnerActionPlan: parsedPlan.length >= 2 ? parsedPlan : defaultActionPlan,
    beginnerMistakes:
      parsedMistakes.length >= 2 ? parsedMistakes : defaultMistakes,
    simpleGlossary: rawGlossary.length >= 2 ? rawGlossary : defaultGlossary,
  };
}

function toSafeNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return value;
  }
  if (typeof value === "string") {
    const cleaned = value
      .replace(/\s+/g, "")
      .replace(",", ".")
      .replace(/[^0-9.\-]/g, "");
    const parsed = Number.parseFloat(cleaned);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return fallback;
}

function buildFallbackBasePrice(symbol: string, category: MarketCategory): number {
  const s = symbol.toUpperCase();
  if (s.includes("XAU") || s.includes("GOLD")) return 2650;
  if (s.includes("XAG") || s.includes("SILVER")) return 31.2;
  if (s.includes("WTI") || s.includes("BRENT")) return 71.5;
  if (s.includes("BTC")) return 91500;
  if (s.includes("ETH")) return 3150;
  if (s.includes("SOL")) return 215;
  if (s.includes("EUR/USD") || s.includes("EURUSD")) return 1.085;
  if (s.includes("GBP/USD") || s.includes("GBPUSD")) return 1.275;
  if (s.includes("USD/JPY") || s.includes("USDJPY")) return 152.5;
  if (s.includes("DXY")) return 104.2;
  if (category === "forex") return 1.1;
  if (category === "crypto") return 1000;
  return 100;
}

function normalizeStrategy(
  raw: unknown,
  levelLabel: string,
  defaults: Partial<TradingStrategyPlan>
): TradingStrategyPlan {
  const obj = (raw ?? {}) as Record<string, unknown>;
  return {
    levelLabel,
    title: cleanString(obj.title, defaults.title ?? `Plan ${levelLabel}`, 140),
    approach: cleanString(
      obj.approach,
      defaults.approach ?? "Approche structurée avec gestion stricte du risque",
      160
    ),
    timeframe: cleanString(obj.timeframe, defaults.timeframe ?? "H4 / D1", 60),
    direction: cleanString(
      obj.direction,
      defaults.direction ?? "Confirmation directionnelle",
      60
    ),
    entryZone: cleanString(
      obj.entryZone,
      defaults.entryZone ?? "Zone de repli technique autour du pivot",
      100
    ),
    stopLoss: cleanString(
      obj.stopLoss,
      defaults.stopLoss ?? "Au-delà du niveau d'invalidation S1/R1",
      100
    ),
    takeProfit1: cleanString(
      obj.takeProfit1,
      defaults.takeProfit1 ?? "Premier objectif sur niveau clé",
      100
    ),
    takeProfit2: cleanString(
      obj.takeProfit2,
      defaults.takeProfit2 ?? "Extension vers S2 / R2",
      100
    ),
    riskRewardRatio: cleanString(obj.riskRewardRatio, "1 : 2,0", 40),
    maxRiskPerTrade: cleanString(
      obj.maxRiskPerTrade,
      defaults.maxRiskPerTrade ?? "1 % maximum du capital",
      80
    ),
    indicators: cleanStringArray(obj.indicators, 5, 60),
    steps: cleanStringArray(obj.steps, 5, 260),
    pitfallsToAvoid: cleanStringArray(obj.pitfallsToAvoid, 4, 220),
  };
}

export async function generateEditorialDossier(params: {
  marketSymbol: string;
  marketName: string;
  marketCategory?: string;
  newsId?: string;
  newsTitle: string;
  newsSummary: string;
  sourceName?: string;
  sourceUrl?: string;
  indicativePrice?: string;
  bias?: string;
}): Promise<EditorialDossierResult> {
  const marketSymbol = cleanString(params.marketSymbol, "MARCHÉ", 32);
  const marketName = cleanString(params.marketName, marketSymbol, 100);
  const newsTitle = cleanString(params.newsTitle, "", 240);
  const newsSummary = cleanString(params.newsSummary, "", 500);

  if (!newsTitle) {
    const err = new Error(
      "Le titre de l'actualité est requis pour rédiger le dossier éditorial."
    ) as Error & { status?: number };
    err.status = 400;
    throw err;
  }

  const cacheKey = `${marketSymbol.toLowerCase()}::${newsTitle.toLowerCase().slice(0, 80)}`;
  const cached = articleCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.value, cached: true };
  }

  const category = normalizeCategory(
    params.marketCategory,
    `${marketSymbol} ${marketName} ${newsTitle}`
  );
  const nowIso = new Date().toISOString();

  const [{ headlines }, spotQuote] = await Promise.all([
    aggregateMultiEngineNews(`${marketSymbol} ${marketName}`),
    fetchLiveSpotQuote(`${marketSymbol} ${marketName}`),
  ]);

  const anchoredPrice = spotQuote?.formattedPrice || params.indicativePrice || "";

  const systemInstruction = `Tu es l'analyste macroéconomique et rédacteur éditorial senior d'Eradiz (média financier francophone).
Tu rédiges un dossier complet, rigoureux, illustré de chiffres réels et de stratégies concrètes de trading pour 3 profils (Débutant, Intermédiaire, Avancé/Pro).
Tu réponds EXCLUSIVEMENT avec un objet JSON valide en français, sans aucun commentaire ni texte en dehors du JSON.
Important : les niveaux numériques de chartData doivent être ancrés sur le cours réel actuel et strictement ordonnés (support2 < support1 < pivot < resistance1 < resistance2).`;

  const prompt = `Horodatage : ${nowIso}.
Marché : ${marketName} (${marketSymbol})
Cours en direct observé : ${anchoredPrice || "à aligner sur les dépêches récentes"}
Actualité cliquée : "${newsTitle}"
Résumé initial : "${newsSummary}"
Source initiale : ${params.sourceName || "Veille multi-sources"}

Rédige un dossier journalistique et stratégique approfondi en français basé sur cette actualité et les dépêches récentes ci-dessous.

Retourne STRICTEMENT cet objet JSON :
{
  "headline": "Grand titre journalistique percutant en français (max 140 caractères)",
  "standfirst": "Chapô éditorial de 2 à 3 phrases résumant l'enjeu clé pour les traders.",
  "readTimeMinutes": 4,
  "publishedLabel": "Édition en direct",
  "bias": "haussier | baissier | neutre",
  "confidenceContext": "1 phrase expliquant pourquoi le marché penche vers ce biais.",
  "visualTheme": "gold | forex | crypto | commodities | macro",
  "visualCaptionPrimary": "Légende éditoriale de la photo principale (1 phrase).",
  "visualCaptionSecondary": "Légende éditoriale de la seconde illustration analytique (1 phrase).",
  "keyFigures": [
    { "label": "Nom indicateur court", "value": "Chiffre clair", "context": "Explication courte" }
  ],
  "sections": [
    {
      "heading": "1. Ce qui se passe réellement sur le marché",
      "paragraphs": ["Paragraphe riche 1", "Paragraphe riche 2"],
      "highlightMetric": { "label": "Point clé", "value": "Valeur chiffrée", "note": "Interprétation rapide" }
    },
    {
      "heading": "2. Conséquences sur les flux et niveaux techniques",
      "paragraphs": ["Paragraphe riche 1", "Paragraphe riche 2"]
    },
    {
      "heading": "3. Scénario principal et seuils d'invalidation",
      "paragraphs": ["Paragraphe riche 1", "Paragraphe riche 2"]
    }
  ],
  "chartData": {
    "unit": "ex: $/oz ou $ ou pts",
    "timeframeLabel": "Trajectoire récente & projection 48h",
    "currentPrice": ${spotQuote ? spotQuote.price : 2650},
    "support2": 2580,
    "support1": 2620,
    "pivot": 2648,
    "resistance1": 2685,
    "resistance2": 2720,
    "points": [
      { "label": "J-5", "price": 2610 },
      { "label": "J-4", "price": 2624 },
      { "label": "J-3", "price": 2618 },
      { "label": "J-2", "price": 2639 },
      { "label": "J-1", "price": 2645 },
      { "label": "Actuel", "price": ${spotQuote ? spotQuote.price : 2650} },
      { "label": "+24h", "price": 2672, "projected": true, "altPrice": 2630 },
      { "label": "+48h", "price": 2690, "projected": true, "altPrice": 2605 }
    ],
    "primaryScenarioNote": "Description courte du scénario principal tracé en bleu.",
    "alternativeScenarioNote": "Description courte du scénario alternatif d'invalidation."
  },
  "strategies": {
    "debutant": {
      "title": "Nom concret de la stratégie débutant",
      "approach": "Approche simple à faible risque",
      "timeframe": "Journalier (D1) ou H4",
      "direction": "Achat sur repli | Vente sur rebond | Attente de cassure",
      "entryZone": "Zone de prix précise",
      "stopLoss": "Niveau précis d'invalidation",
      "takeProfit1": "Objectif prudent 1",
      "takeProfit2": "Objectif 2",
      "riskRewardRatio": "1 : 2,0",
      "maxRiskPerTrade": "0,5 % à 1 % max du capital, sans effet de levier excessif",
      "indicators": ["Moyenne Mobile 50", "Support / Résistance", "RSI 14"],
      "steps": ["Étape 1 claire", "Étape 2 claire", "Étape 3 claire"],
      "pitfallsToAvoid": ["Erreur fréquente 1", "Erreur fréquente 2"]
    },
    "intermediaire": {
      "title": "Nom concret de la stratégie intermédiaire",
      "approach": "Swing / Intraday structuré sur confirmation",
      "timeframe": "H1 / H4",
      "direction": "...",
      "entryZone": "...",
      "stopLoss": "...",
      "takeProfit1": "...",
      "takeProfit2": "...",
      "riskRewardRatio": "1 : 2,5",
      "maxRiskPerTrade": "1 % max du capital avec prise de profit partielle",
      "indicators": ["EMA 20 / 50", "VWAP ou Fibonacci", "Volume / Momentum"],
      "steps": ["Étape 1", "Étape 2", "Étape 3", "Étape 4"],
      "pitfallsToAvoid": ["Erreur 1", "Erreur 2"]
    },
    "avance": {
      "title": "Nom concret de la stratégie avancée / Pro",
      "approach": "Exécution tactique sur liquidité, cassure ou corrélation macro",
      "timeframe": "M15 / H1 (aligné H4)",
      "direction": "...",
      "entryZone": "...",
      "stopLoss": "...",
      "takeProfit1": "...",
      "takeProfit2": "...",
      "riskRewardRatio": "1 : 3,0",
      "maxRiskPerTrade": "0,75 % à 1,5 % avec gestion dynamique du stop suiveur",
      "indicators": ["Structure de liquidité (BOS/CHoCH)", "Corrélation DXY / Taux US", "VWAP de session"],
      "steps": ["Étape 1", "Étape 2", "Étape 3", "Étape 4"],
      "pitfallsToAvoid": ["Erreur 1", "Erreur 2"]
    }
  },
  "riskChecklist": [
    "Règle de gestion du risque 1",
    "Règle de gestion du risque 2",
    "Règle de gestion du risque 3"
  ]
}

Assure-toi que les valeurs de chartData correspondent bien à l'échelle de prix réelle de ${marketSymbol} (${anchoredPrice || "échelle réelle du marché"}).`;

  let parsed: Record<string, unknown> = {};
  let sources: GroundedSource[] = [];
  let usedDossierFallback = false;

  try {
    const aiOutput = await generateGroundedJson(
      prompt,
      systemInstruction,
      headlines,
      true
    );
    parsed = aiOutput.parsed;
    sources = aiOutput.sources;
  } catch (err) {
    usedDossierFallback = true;
    console.warn(
      "[generateEditorialDossier] Falling back to live-anchored quantitative dossier:",
      err instanceof Error ? err.message : String(err)
    );
    sources = headlines.slice(0, 8).map((h) => ({
      title: `${h.source} — ${h.title.slice(0, 65)}`,
      uri: h.link,
      engine: h.engine,
    }));
  }

  const fallbackPrice =
    spotQuote?.price ?? buildFallbackBasePrice(marketSymbol, category);
  const rawChart = (parsed.chartData as Record<string, unknown>) ?? {};
  const currentPrice = spotQuote?.price ?? toSafeNumber(rawChart.currentPrice, fallbackPrice);

  let support1 = toSafeNumber(
    rawChart.support1,
    Number((currentPrice * 0.985).toPrecision(5))
  );
  let support2 = toSafeNumber(
    rawChart.support2,
    Number((currentPrice * 0.97).toPrecision(5))
  );
  let resistance1 = toSafeNumber(
    rawChart.resistance1,
    Number((currentPrice * 1.015).toPrecision(5))
  );
  let resistance2 = toSafeNumber(
    rawChart.resistance2,
    Number((currentPrice * 1.03).toPrecision(5))
  );
  let pivot = toSafeNumber(rawChart.pivot, currentPrice);

  // Sanity guard if LLM scale drifts far from real live spot price
  if (
    spotQuote &&
    (support1 < currentPrice * 0.7 ||
      support1 >= currentPrice ||
      resistance1 > currentPrice * 1.3 ||
      resistance1 <= currentPrice)
  ) {
    support1 = Number((currentPrice * 0.985).toPrecision(5));
    support2 = Number((currentPrice * 0.968).toPrecision(5));
    pivot = Number(currentPrice.toPrecision(5));
    resistance1 = Number((currentPrice * 1.016).toPrecision(5));
    resistance2 = Number((currentPrice * 1.034).toPrecision(5));
  } else {
    if (support1 >= currentPrice)
      support1 = Number((currentPrice * 0.985).toPrecision(5));
    if (support2 >= support1) support2 = Number((support1 * 0.985).toPrecision(5));
    if (resistance1 <= currentPrice)
      resistance1 = Number((currentPrice * 1.015).toPrecision(5));
    if (resistance2 <= resistance1)
      resistance2 = Number((resistance1 * 1.015).toPrecision(5));
    if (pivot <= support1 || pivot >= resistance1) pivot = currentPrice;
  }

  const rawPoints = Array.isArray(rawChart.points) ? rawChart.points : [];
  let points: ChartPoint[] = rawPoints
    .slice(0, 12)
    .map((pt, idx) => {
      const p = (pt ?? {}) as Record<string, unknown>;
      const price = toSafeNumber(p.price, currentPrice);
      const projected = Boolean(p.projected);
      const altPrice =
        projected && p.altPrice !== undefined
          ? toSafeNumber(p.altPrice, support1)
          : undefined;
      return {
        label: cleanString(p.label, `T${idx + 1}`, 20),
        price,
        ...(projected ? { projected: true } : {}),
        ...(altPrice !== undefined ? { altPrice } : {}),
      };
    })
    .filter(
      (p) =>
        Number.isFinite(p.price) &&
        p.price > currentPrice * 0.6 &&
        p.price < currentPrice * 1.4
    );

  const bias = normalizeBias(parsed.bias ?? params.bias);

  if (points.length < 5) {
    const step = (resistance1 - support1) / 6;
    const dir = bias === "baissier" ? -1 : 1;
    points = [
      {
        label: "J-5",
        price: Number((currentPrice - dir * step * 2.1).toPrecision(5)),
      },
      {
        label: "J-4",
        price: Number((currentPrice - dir * step * 1.4).toPrecision(5)),
      },
      {
        label: "J-3",
        price: Number((currentPrice - dir * step * 1.8).toPrecision(5)),
      },
      {
        label: "J-2",
        price: Number((currentPrice - dir * step * 0.7).toPrecision(5)),
      },
      {
        label: "J-1",
        price: Number((currentPrice - dir * step * 0.3).toPrecision(5)),
      },
      { label: "Actuel", price: currentPrice },
      {
        label: "+24h",
        price: Number((currentPrice + dir * step * 1.2).toPrecision(5)),
        projected: true,
        altPrice: Number((currentPrice - dir * step * 1.1).toPrecision(5)),
      },
      {
        label: "+48h",
        price: Number((currentPrice + dir * step * 2.2).toPrecision(5)),
        projected: true,
        altPrice: Number((currentPrice - dir * step * 2.0).toPrecision(5)),
      },
    ];
  }

  const rawSections = Array.isArray(parsed.sections) ? parsed.sections : [];
  const sections = rawSections
    .slice(0, 5)
    .map((sec, idx) => {
      const s = (sec ?? {}) as Record<string, unknown>;
      const hm = s.highlightMetric as Record<string, unknown> | undefined;
      const hasHighlight =
        hm && typeof hm.label === "string" && typeof hm.value === "string";
      return {
        heading: cleanString(s.heading, `Section ${idx + 1}`, 160),
        paragraphs: cleanStringArray(s.paragraphs, 4, 1200),
        ...(hasHighlight
          ? {
              highlightMetric: {
                label: cleanString(hm.label, "Indicateur", 80),
                value: cleanString(hm.value, "—", 80),
                note: cleanString(hm.note, "", 200),
              },
            }
          : {}),
      };
    })
    .filter((s) => s.paragraphs.length > 0);

  if (sections.length === 0) {
    sections.push({
      heading: "1. Analyse fondamentale et dynamique actuelle",
      paragraphs: [
        newsSummary ||
          `Les opérateurs réévaluent actuellement leurs positions sur ${marketName} (${marketSymbol}) à la lumière de cette actualité.`,
        `La réaction des prix autour du pivot ${pivot} constitue le principal baromètre de conviction pour les prochaines séances.`,
      ],
    });
  }

  const rawKeyFigures = Array.isArray(parsed.keyFigures)
    ? parsed.keyFigures
    : [];
  const keyFigures = rawKeyFigures
    .slice(0, 4)
    .map((kf) => {
      const k = (kf ?? {}) as Record<string, unknown>;
      return {
        label: cleanString(k.label, "Niveau clé", 60),
        value: cleanString(k.value, "—", 60),
        context: cleanString(k.context, "", 120),
      };
    })
    .filter((k) => Boolean(k.label && k.value));

  if (keyFigures.length === 0) {
    keyFigures.push(
      {
        label: "Cours en direct",
        value: spotQuote ? spotQuote.formattedPrice : `${currentPrice}`,
        context: "Zone de référence actuelle",
      },
      {
        label: "Support S1",
        value: `${support1}`,
        context: "Premier seuil acheteur",
      },
      {
        label: "Résistance R1",
        value: `${resistance1}`,
        context: "Premier obstacle vendeur",
      }
    );
  }

  const rawStrategies = (parsed.strategies as Record<string, unknown>) ?? {};
  const strategies = {
    debutant: normalizeStrategy(rawStrategies.debutant, "Débutant", {
      title: "Approche prudente sur confirmation de tendance",
      timeframe: "Journalier (D1) / H4",
      maxRiskPerTrade: "0,5 % à 1 % max du capital",
    }),
    intermediaire: normalizeStrategy(
      rawStrategies.intermediaire,
      "Intermédiaire",
      {
        title: "Swing structuré sur repli vers zone clé",
        timeframe: "H1 / H4",
        maxRiskPerTrade: "1 % max du capital avec prise partielle",
      }
    ),
    avance: normalizeStrategy(rawStrategies.avance, "Avancé / Pro", {
      title: "Exécution tactique sur cassure et corrélation macro",
      timeframe: "M15 / H1 aligné H4",
      maxRiskPerTrade: "0,75 % à 1,5 % avec stop suiveur",
    }),
  };

  const mergedSources: GroundedSource[] = [...sources];
  if (
    params.sourceUrl &&
    params.sourceUrl.startsWith("http") &&
    !mergedSources.some((s) => s.uri === params.sourceUrl)
  ) {
    mergedSources.unshift({
      title: cleanString(params.sourceName, "Source principale", 80),
      uri: params.sourceUrl,
    });
  }

  const visualTheme = normalizeVisualTheme(
    parsed.visualTheme,
    category,
    `${marketSymbol} ${newsTitle}`
  );

  const dossier: EditorialDossierResult = {
    id: sanitizeId(
      params.newsId || `${marketSymbol}-${newsTitle.slice(0, 32)}`,
      "dossier"
    ),
    headline: cleanString(parsed.headline, newsTitle, 220),
    standfirst: cleanString(
      parsed.standfirst,
      newsSummary ||
        `Décryptage complet des enjeux et stratégies de trading sur ${marketName}.`,
      600
    ),
    readTimeMinutes: Math.max(
      2,
      Math.min(10, Math.round(toSafeNumber(parsed.readTimeMinutes, 4)))
    ),
    publishedLabel: cleanString(parsed.publishedLabel, "Édition en direct", 48),
    marketSymbol,
    marketName,
    marketCategory: category,
    bias,
    confidenceContext: cleanString(
      parsed.confidenceContext,
      `Lecture consolidée des flux récents et des niveaux techniques de ${marketSymbol}.`,
      260
    ),
    visualTheme,
    visualCaptionPrimary: cleanString(
      parsed.visualCaptionPrimary,
      `Illustration éditoriale — Dynamique actuelle du marché ${marketName} (${marketSymbol}).`,
      200
    ),
    visualCaptionSecondary: cleanString(
      parsed.visualCaptionSecondary,
      `Lecture structurelle — Articulation entre facteurs macroéconomiques et zones techniques sur ${marketSymbol}.`,
      200
    ),
    sections,
    keyFigures,
    chartData: {
      unit: cleanString(
        rawChart.unit,
        resolveMarketTickers(marketSymbol).unit || "USD",
        24
      ),
      timeframeLabel: cleanString(
        rawChart.timeframeLabel,
        "Trajectoire récente & projection 48h",
        80
      ),
      currentPrice,
      support2,
      support1,
      pivot,
      resistance1,
      resistance2,
      points,
      primaryScenarioNote: cleanString(
        rawChart.primaryScenarioNote,
        `Maintien au-dessus du pivot ${pivot} en direction de ${resistance1}.`,
        220
      ),
      alternativeScenarioNote: cleanString(
        rawChart.alternativeScenarioNote,
        `Cassure sous ${support1} ouvrant un repli vers ${support2}.`,
        220
      ),
    },
    strategies,
    riskChecklist: cleanStringArray(parsed.riskChecklist, 5, 220).length
      ? cleanStringArray(parsed.riskChecklist, 5, 220)
      : [
          "Ne risquez jamais plus de 1 % de votre capital total sur une seule position.",
          "Attendez la clôture d'une bougie de confirmation avant d'entrer sur un niveau clé.",
          "Surveillez le calendrier économique (annonces Fed, BCE, inflation CPI) qui peut provoquer des pics de volatilité.",
        ],
    sources: mergedSources.slice(0, 8),
    disclaimer:
      "Avertissement : Les analyses, scénarios graphiques et stratégies publiés par Eradiz sont fournis à titre strictement informatif et pédagogique. Le trading sur l'Or, le Forex et les Cryptomonnaies comporte un risque élevé de perte en capital et ne constitue pas un conseil en investissement personnalisé.",
  };

  articleCache.set(cacheKey, {
    expiresAt: Date.now() + (usedDossierFallback ? 2 * 60 * 1000 : ARTICLE_CACHE_TTL_MS),
    value: dossier,
  });

  return dossier;
}
