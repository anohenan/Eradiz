import type { MarketCategory } from "../types/market";

export interface TradingViewSymbolMeta {
  tvSymbol: string;
  feedLabel: string;
}

/**
 * Maps every cataloged market symbol to an unrestricted, live TradingView embed symbol
 * (OANDA, FX, BINANCE, TVC, CAPITALCOM, NASDAQ, EURONEXT) so charts render cleanly
 * inside TradingView's Advanced Chart & Technical Analysis widgets without paywall blocks.
 */
const EXACT_TRADINGVIEW_MAP: Record<string, TradingViewSymbolMeta> = {
  // 1. Or, Métaux & Matières Premières
  "XAU/USD": { tvSymbol: "OANDA:XAUUSD", feedLabel: "OANDA · Or Spot" },
  "XAG/USD": { tvSymbol: "OANDA:XAGUSD", feedLabel: "OANDA · Argent Spot" },
  WTI: { tvSymbol: "TVC:USOIL", feedLabel: "TVC · Pétrole Brut WTI" },
  BRENT: { tvSymbol: "TVC:UKOIL", feedLabel: "TVC · Pétrole Brent" },
  NGAS: { tvSymbol: "OANDA:NATGASUSD", feedLabel: "OANDA · Gaz Naturel" },
  COPPER: { tvSymbol: "OANDA:XCUUSD", feedLabel: "OANDA · Cuivre Spot" },
  "XPT/USD": { tvSymbol: "OANDA:XPTUSD", feedLabel: "OANDA · Platine Spot" },
  "XPD/USD": { tvSymbol: "OANDA:XPDUSD", feedLabel: "OANDA · Palladium Spot" },
  COFFEE: {
    tvSymbol: "CAPITALCOM:COFFEEARABICA",
    feedLabel: "Capital.com · Café Arabica",
  },
  WHEAT: { tvSymbol: "OANDA:WHEATUSD", feedLabel: "OANDA · Blé" },
  COCOA: { tvSymbol: "CAPITALCOM:COCOA", feedLabel: "Capital.com · Cacao" },

  // 2. Forex — Paires Majeures, Mineures & DXY
  "EUR/USD": { tvSymbol: "FX:EURUSD", feedLabel: "FXCM · Interbancaire" },
  "GBP/USD": { tvSymbol: "FX:GBPUSD", feedLabel: "FXCM · Interbancaire" },
  "USD/JPY": { tvSymbol: "FX:USDJPY", feedLabel: "FXCM · Interbancaire" },
  DXY: { tvSymbol: "TVC:DXY", feedLabel: "TVC · Indice Dollar US" },
  "USD/CHF": { tvSymbol: "FX:USDCHF", feedLabel: "FXCM · Interbancaire" },
  "AUD/USD": { tvSymbol: "FX:AUDUSD", feedLabel: "FXCM · Interbancaire" },
  "USD/CAD": { tvSymbol: "FX:USDCAD", feedLabel: "FXCM · Interbancaire" },
  "NZD/USD": { tvSymbol: "FX:NZDUSD", feedLabel: "FXCM · Interbancaire" },
  "EUR/GBP": { tvSymbol: "FX:EURGBP", feedLabel: "FXCM · Interbancaire" },
  "EUR/JPY": { tvSymbol: "FX:EURJPY", feedLabel: "FXCM · Interbancaire" },
  "GBP/JPY": { tvSymbol: "FX:GBPJPY", feedLabel: "FXCM · Interbancaire" },
  "EUR/CHF": { tvSymbol: "FX:EURCHF", feedLabel: "FXCM · Interbancaire" },
  "EUR/AUD": { tvSymbol: "FX:EURAUD", feedLabel: "FXCM · Interbancaire" },
  "AUD/JPY": { tvSymbol: "FX:AUDJPY", feedLabel: "FXCM · Interbancaire" },
  "CAD/JPY": { tvSymbol: "FX:CADJPY", feedLabel: "FXCM · Interbancaire" },

  // 3. Cryptomonnaies Majeures (Binance Spot 24/7)
  "BTC/USD": { tvSymbol: "BINANCE:BTCUSDT", feedLabel: "Binance · Spot 24/7" },
  "ETH/USD": { tvSymbol: "BINANCE:ETHUSDT", feedLabel: "Binance · Spot 24/7" },
  "SOL/USD": { tvSymbol: "BINANCE:SOLUSDT", feedLabel: "Binance · Spot 24/7" },
  "XRP/USD": { tvSymbol: "BINANCE:XRPUSDT", feedLabel: "Binance · Spot 24/7" },
  "BNB/USD": { tvSymbol: "BINANCE:BNBUSDT", feedLabel: "Binance · Spot 24/7" },
  "ADA/USD": { tvSymbol: "BINANCE:ADAUSDT", feedLabel: "Binance · Spot 24/7" },
  "AVAX/USD": { tvSymbol: "BINANCE:AVAXUSDT", feedLabel: "Binance · Spot 24/7" },
  "DOGE/USD": { tvSymbol: "BINANCE:DOGEUSDT", feedLabel: "Binance · Spot 24/7" },
  "LINK/USD": { tvSymbol: "BINANCE:LINKUSDT", feedLabel: "Binance · Spot 24/7" },
  "TON/USD": { tvSymbol: "BINANCE:TONUSDT", feedLabel: "Binance · Spot 24/7" },
  "LTC/USD": { tvSymbol: "BINANCE:LTCUSDT", feedLabel: "Binance · Spot 24/7" },
  "DOT/USD": { tvSymbol: "BINANCE:DOTUSDT", feedLabel: "Binance · Spot 24/7" },
  "SUI/USD": { tvSymbol: "BINANCE:SUIUSDT", feedLabel: "Binance · Spot 24/7" },

  // 4. Indices Boursiers Mondiaux (flux CFD/indices non restreints en widget)
  NAS100: { tvSymbol: "OANDA:NAS100USD", feedLabel: "OANDA · US Tech 100" },
  SPX500: { tvSymbol: "OANDA:SPX500USD", feedLabel: "OANDA · US 500" },
  US30: { tvSymbol: "OANDA:US30USD", feedLabel: "OANDA · Wall Street 30" },
  US2000: { tvSymbol: "OANDA:US2000USD", feedLabel: "OANDA · US Small Cap 2000" },
  CAC40: { tvSymbol: "OANDA:FR40EUR", feedLabel: "OANDA · France 40" },
  DAX40: { tvSymbol: "CAPITALCOM:DE40", feedLabel: "Capital.com · Allemagne 40" },
  UK100: { tvSymbol: "OANDA:UK100GBP", feedLabel: "OANDA · UK 100" },
  JP225: { tvSymbol: "OANDA:JP225USD", feedLabel: "OANDA · Japon 225" },
  HSI: { tvSymbol: "OANDA:HK33HKD", feedLabel: "OANDA · Hong Kong" },

  // 5. Actions Majeures US & Europe
  NVDA: { tvSymbol: "NASDAQ:NVDA", feedLabel: "Nasdaq · Action US" },
  AAPL: { tvSymbol: "NASDAQ:AAPL", feedLabel: "Nasdaq · Action US" },
  TSLA: { tvSymbol: "NASDAQ:TSLA", feedLabel: "Nasdaq · Action US" },
  MSFT: { tvSymbol: "NASDAQ:MSFT", feedLabel: "Nasdaq · Action US" },
  AMZN: { tvSymbol: "NASDAQ:AMZN", feedLabel: "Nasdaq · Action US" },
  META: { tvSymbol: "NASDAQ:META", feedLabel: "Nasdaq · Action US" },
  GOOGL: { tvSymbol: "NASDAQ:GOOGL", feedLabel: "Nasdaq · Action US" },
  AMD: { tvSymbol: "NASDAQ:AMD", feedLabel: "Nasdaq · Action US" },
  NFLX: { tvSymbol: "NASDAQ:NFLX", feedLabel: "Nasdaq · Action US" },
  LVMH: { tvSymbol: "EURONEXT:MC", feedLabel: "Euronext Paris · MC" },
  TTE: { tvSymbol: "EURONEXT:TTE", feedLabel: "Euronext Paris · TTE" },
  AIR: { tvSymbol: "EURONEXT:AIR", feedLabel: "Euronext Paris · AIR" },
  BNP: { tvSymbol: "EURONEXT:BNP", feedLabel: "Euronext Paris · BNP" },
};

const FIAT_CODES = new Set([
  "EUR",
  "USD",
  "GBP",
  "JPY",
  "CHF",
  "AUD",
  "CAD",
  "NZD",
  "SEK",
  "NOK",
  "SGD",
  "HKD",
  "MXN",
  "ZAR",
  "TRY",
  "CNH",
]);

export function resolveTradingViewSymbol(
  rawSymbol: string,
  marketName = "",
  category?: MarketCategory
): TradingViewSymbolMeta {
  const cleaned = rawSymbol.trim().toUpperCase().replace(/\s+/g, "");

  if (EXACT_TRADINGVIEW_MAP[cleaned]) {
    return EXACT_TRADINGVIEW_MAP[cleaned];
  }

  // Handle common alias forms (e.g. BTCUSD -> BTC/USD, EURUSD -> EUR/USD, GER40 -> DAX40)
  const aliasKey = cleaned.replace("-", "/");
  if (EXACT_TRADINGVIEW_MAP[aliasKey]) {
    return EXACT_TRADINGVIEW_MAP[aliasKey];
  }

  const combinedLower = `${rawSymbol} ${marketName}`.toLowerCase();

  if (combinedLower.includes("gold") || combinedLower.includes("xau") || /\bor\b/.test(combinedLower)) {
    return EXACT_TRADINGVIEW_MAP["XAU/USD"];
  }
  if (combinedLower.includes("silver") || combinedLower.includes("xag") || combinedLower.includes("argent")) {
    return EXACT_TRADINGVIEW_MAP["XAG/USD"];
  }
  if (combinedLower.includes("brent")) return EXACT_TRADINGVIEW_MAP.BRENT;
  if (combinedLower.includes("wti") || combinedLower.includes("pétrole") || combinedLower.includes("petrole") || combinedLower.includes("crude")) {
    return EXACT_TRADINGVIEW_MAP.WTI;
  }
  if (combinedLower.includes("nasdaq") || combinedLower.includes("us100") || combinedLower.includes("ndx")) {
    return EXACT_TRADINGVIEW_MAP.NAS100;
  }
  if (combinedLower.includes("s&p") || combinedLower.includes("sp500") || combinedLower.includes("us500") || combinedLower.includes("spx")) {
    return EXACT_TRADINGVIEW_MAP.SPX500;
  }
  if (combinedLower.includes("dow") || combinedLower.includes("us30") || combinedLower.includes("dji")) {
    return EXACT_TRADINGVIEW_MAP.US30;
  }
  if (combinedLower.includes("cac")) return EXACT_TRADINGVIEW_MAP.CAC40;
  if (combinedLower.includes("dax") || combinedLower.includes("ger40")) return EXACT_TRADINGVIEW_MAP.DAX40;
  if (combinedLower.includes("ftse") || combinedLower.includes("uk100")) return EXACT_TRADINGVIEW_MAP.UK100;
  if (combinedLower.includes("nikkei") || combinedLower.includes("jp225")) return EXACT_TRADINGVIEW_MAP.JP225;
  if (combinedLower.includes("dxy") || combinedLower.includes("indice dollar")) return EXACT_TRADINGVIEW_MAP.DXY;

  // Dynamic FX pair detection (e.g. "GBP/AUD" or "EURCAD")
  const fxSlashMatch = cleaned.match(/^([A-Z]{3})\/([A-Z]{3})$/);
  if (fxSlashMatch && FIAT_CODES.has(fxSlashMatch[1]) && FIAT_CODES.has(fxSlashMatch[2])) {
    return {
      tvSymbol: `FX:${fxSlashMatch[1]}${fxSlashMatch[2]}`,
      feedLabel: "FXCM · Interbancaire",
    };
  }
  if (cleaned.length === 6 && FIAT_CODES.has(cleaned.slice(0, 3)) && FIAT_CODES.has(cleaned.slice(3, 6))) {
    return {
      tvSymbol: `FX:${cleaned}`,
      feedLabel: "FXCM · Interbancaire",
    };
  }

  // Dynamic Crypto pair detection (e.g. "PEPE/USD", "ARB/USDT", or category === "crypto")
  const cryptoPairMatch = cleaned.match(/^([A-Z0-9]{2,8})(?:\/?(?:USD|USDT|EUR))?$/);
  if (
    category === "crypto" ||
    cleaned.endsWith("/USD") ||
    cleaned.endsWith("/USDT") ||
    cleaned.endsWith("USDT")
  ) {
    const base = cryptoPairMatch ? cryptoPairMatch[1] : cleaned.replace(/[^A-Z0-9]/g, "");
    if (base && !FIAT_CODES.has(base)) {
      return {
        tvSymbol: `BINANCE:${base}USDT`,
        feedLabel: "Binance · Spot 24/7",
      };
    }
  }

  // Dynamic Stock / ETF ticker fallback (alphanumeric ticker up to 6 chars)
  const cleanTicker = cleaned.replace(/[^A-Z0-9.:]/g, "");
  if (cleanTicker.length >= 1 && cleanTicker.length <= 12) {
    return {
      tvSymbol: cleanTicker,
      feedLabel: "TradingView · Marché direct",
    };
  }

  return EXACT_TRADINGVIEW_MAP["XAU/USD"];
}
