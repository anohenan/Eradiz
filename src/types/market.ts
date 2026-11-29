export type MarketCategory =
  | "or-matieres"
  | "forex"
  | "crypto"
  | "indices"
  | "actions";

export type MarketBias = "haussier" | "baissier" | "neutre";
export type VisualTheme = "gold" | "forex" | "crypto" | "commodities" | "macro";
export type StrategyLevel = "debutant" | "intermediaire" | "avance";

export type AppView =
  | "home"
  | "market"
  | "article"
  | "strategies"
  | "bookmarks"
  | "about"
  | "privacy"
  | "legal";

export interface GroundedSource {
  title: string;
  uri: string;
  engine?: string;
}

export interface FeaturedMarket {
  symbol: string;
  name: string;
  query: string;
  category: MarketCategory;
  categoryLabel: string;
  visualTheme: VisualTheme;
  tagline: string;
  keyDrivers: string;
  sessionNote: string;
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

export interface MarketNewsResponse {
  market: MarketOverview;
  forecast?: MarketBeginnerForecast;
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

export interface EditorialDossier {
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

export interface UserProfileRecord {
  uid: string;
  email: string;
  displayName: string;
  provider: "google" | "password";
  preferredLevel: StrategyLevel;
}

export interface WatchlistItemRecord {
  id: string;
  uid: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  query: string;
  createdAtMs: number;
}

export interface SavedArticleRecord {
  id: string;
  uid: string;
  articleId: string;
  marketSymbol: string;
  marketName: string;
  marketCategory: MarketCategory;
  headline: string;
  standfirst: string;
  bias: MarketBias;
  visualTheme: VisualTheme;
  dossier: EditorialDossier;
  createdAtMs: number;
}

export interface SearchHistoryRecord {
  id: string;
  uid: string;
  query: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  createdAtMs: number;
}
