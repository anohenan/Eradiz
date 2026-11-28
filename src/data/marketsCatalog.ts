import type {
  FeaturedMarket,
  MarketCategory,
  StrategyLevel,
  VisualTheme,
} from "../types/market";

import heroTradingDeskImg from "../assets/images/hero_trading_desk_1795719043149.jpg";
import editorialGoldBullionImg from "../assets/images/editorial_gold_bullion_1795719044168.jpg";
import marketSilverBullionImg from "../assets/images/market_silver_bullion_1795720298200.jpg";
import editorialCommoditiesEnergyImg from "../assets/images/editorial_commodities_energy_1795719046914.jpg";
import marketCopperMetalsImg from "../assets/images/market_copper_metals_1795817568275.jpg";
import marketNaturalGasImg from "../assets/images/market_natural_gas_1795817569105.jpg";
import marketEurUsdForexImg from "../assets/images/market_eur_usd_forex_1795720298476.jpg";
import marketUsdDollarDxyImg from "../assets/images/market_usd_dollar_dxy_1795720300035.jpg";
import marketGbpPoundForexImg from "../assets/images/market_gbp_pound_forex_1795720300064.jpg";
import marketJpyYenForexImg from "../assets/images/market_jpy_yen_forex_1795720300499.jpg";
import editorialForexMacroImg from "../assets/images/editorial_forex_macro_1795719045278.jpg";
import marketBitcoinCoinImg from "../assets/images/market_bitcoin_coin_1795720296171.jpg";
import marketEthereumCoinImg from "../assets/images/market_ethereum_coin_1795720296207.jpg";
import marketSolanaCoinImg from "../assets/images/market_solana_coin_1795720295975.jpg";
import marketAltcoinsCryptoImg from "../assets/images/market_altcoins_crypto_1795817568812.jpg";
import editorialCryptoNetworkImg from "../assets/images/editorial_crypto_network_1795719045590.jpg";
import marketStockIndicesImg from "../assets/images/market_stock_indices_1795817566782.jpg";
import marketUsTechStocksImg from "../assets/images/market_us_tech_stocks_1795817567567.jpg";

export const EDITORIAL_IMAGES = {
  hero: heroTradingDeskImg,
  gold: editorialGoldBullionImg,
  silver: marketSilverBullionImg,
  copper: marketCopperMetalsImg,
  naturalGas: marketNaturalGasImg,
  commodities: editorialCommoditiesEnergyImg,
  eurusd: marketEurUsdForexImg,
  dxy: marketUsdDollarDxyImg,
  gbpusd: marketGbpPoundForexImg,
  usdjpy: marketJpyYenForexImg,
  forex: editorialForexMacroImg,
  bitcoin: marketBitcoinCoinImg,
  ethereum: marketEthereumCoinImg,
  solana: marketSolanaCoinImg,
  altcoins: marketAltcoinsCryptoImg,
  crypto: editorialCryptoNetworkImg,
  indices: marketStockIndicesImg,
  stocks: marketUsTechStocksImg,
  macro: heroTradingDeskImg,
} as const;

export function getMarketEditorialImages(
  marketHint: string,
  fallbackTheme: VisualTheme = "macro",
  headlineHint = ""
): { primary: string; secondary: string } {
  const combined = `${marketHint} ${headlineHint}`.toLowerCase();
  const primaryHint = marketHint.toLowerCase();

  // 1. Explicit asset match on primary market symbol/name first
  if (primaryHint.includes("btc") || primaryHint.includes("bitcoin")) {
    return {
      primary: EDITORIAL_IMAGES.bitcoin,
      secondary: EDITORIAL_IMAGES.crypto,
    };
  }
  if (primaryHint.includes("eth") || primaryHint.includes("ethereum")) {
    return {
      primary: EDITORIAL_IMAGES.ethereum,
      secondary: EDITORIAL_IMAGES.crypto,
    };
  }
  if (primaryHint.includes("sol") || primaryHint.includes("solana")) {
    return {
      primary: EDITORIAL_IMAGES.solana,
      secondary: EDITORIAL_IMAGES.crypto,
    };
  }
  if (
    primaryHint.includes("xrp") ||
    primaryHint.includes("ripple") ||
    primaryHint.includes("bnb") ||
    primaryHint.includes("ada") ||
    primaryHint.includes("cardano") ||
    primaryHint.includes("avax") ||
    primaryHint.includes("avalanche") ||
    primaryHint.includes("doge") ||
    primaryHint.includes("link") ||
    primaryHint.includes("chainlink") ||
    primaryHint.includes("ton") ||
    primaryHint.includes("sui") ||
    primaryHint.includes("ltc") ||
    primaryHint.includes("dot")
  ) {
    return {
      primary: EDITORIAL_IMAGES.altcoins,
      secondary: EDITORIAL_IMAGES.crypto,
    };
  }
  if (
    primaryHint.includes("xag") ||
    primaryHint.includes("silver") ||
    primaryHint.includes("argent") ||
    primaryHint.includes("xpt") ||
    primaryHint.includes("platine") ||
    primaryHint.includes("platinum")
  ) {
    return {
      primary: EDITORIAL_IMAGES.silver,
      secondary: EDITORIAL_IMAGES.gold,
    };
  }
  if (
    primaryHint.includes("copper") ||
    primaryHint.includes("cuivre") ||
    primaryHint.includes("palladium")
  ) {
    return {
      primary: EDITORIAL_IMAGES.copper,
      secondary: EDITORIAL_IMAGES.commodities,
    };
  }
  if (
    primaryHint.includes("xau") ||
    primaryHint.includes("gold") ||
    /\bor\b/.test(primaryHint)
  ) {
    return {
      primary: EDITORIAL_IMAGES.gold,
      secondary: EDITORIAL_IMAGES.dxy,
    };
  }
  if (
    primaryHint.includes("ngas") ||
    primaryHint.includes("gaz") ||
    primaryHint.includes("natural gas")
  ) {
    return {
      primary: EDITORIAL_IMAGES.naturalGas,
      secondary: EDITORIAL_IMAGES.commodities,
    };
  }
  if (
    primaryHint.includes("wti") ||
    primaryHint.includes("brent") ||
    primaryHint.includes("pétrole") ||
    primaryHint.includes("petrole") ||
    primaryHint.includes("oil") ||
    primaryHint.includes("coffee") ||
    primaryHint.includes("café") ||
    primaryHint.includes("cafe") ||
    primaryHint.includes("blé") ||
    primaryHint.includes("cacao")
  ) {
    return {
      primary: EDITORIAL_IMAGES.commodities,
      secondary: EDITORIAL_IMAGES.hero,
    };
  }
  if (
    primaryHint.includes("nas100") ||
    primaryHint.includes("nasdaq") ||
    primaryHint.includes("spx") ||
    primaryHint.includes("s&p") ||
    primaryHint.includes("us30") ||
    primaryHint.includes("dow jones") ||
    primaryHint.includes("us2000") ||
    primaryHint.includes("russell") ||
    primaryHint.includes("cac40") ||
    primaryHint.includes("cac 40") ||
    primaryHint.includes("dax") ||
    primaryHint.includes("uk100") ||
    primaryHint.includes("ftse") ||
    primaryHint.includes("jp225") ||
    primaryHint.includes("nikkei") ||
    primaryHint.includes("indice")
  ) {
    return {
      primary: EDITORIAL_IMAGES.indices,
      secondary: EDITORIAL_IMAGES.hero,
    };
  }
  if (
    primaryHint.includes("nvda") ||
    primaryHint.includes("nvidia") ||
    primaryHint.includes("aapl") ||
    primaryHint.includes("apple") ||
    primaryHint.includes("tsla") ||
    primaryHint.includes("tesla") ||
    primaryHint.includes("msft") ||
    primaryHint.includes("microsoft") ||
    primaryHint.includes("amzn") ||
    primaryHint.includes("amazon") ||
    primaryHint.includes("meta") ||
    primaryHint.includes("googl") ||
    primaryHint.includes("alphabet") ||
    primaryHint.includes("lvmh") ||
    primaryHint.includes("totalenergies") ||
    primaryHint.includes("tte") ||
    primaryHint.includes("airbus") ||
    primaryHint.includes("amd") ||
    primaryHint.includes("netflix") ||
    primaryHint.includes("action")
  ) {
    return {
      primary: EDITORIAL_IMAGES.stocks,
      secondary: EDITORIAL_IMAGES.indices,
    };
  }
  if (
    primaryHint.includes("eur/usd") ||
    primaryHint.includes("eurusd") ||
    primaryHint.includes("eur/gbp") ||
    primaryHint.includes("eur/chf") ||
    primaryHint.includes("euro")
  ) {
    return {
      primary: EDITORIAL_IMAGES.eurusd,
      secondary: EDITORIAL_IMAGES.forex,
    };
  }
  if (
    primaryHint.includes("gbp") ||
    primaryHint.includes("livre") ||
    primaryHint.includes("sterling")
  ) {
    return {
      primary: EDITORIAL_IMAGES.gbpusd,
      secondary: EDITORIAL_IMAGES.forex,
    };
  }
  if (primaryHint.includes("jpy") || primaryHint.includes("yen")) {
    return {
      primary: EDITORIAL_IMAGES.usdjpy,
      secondary: EDITORIAL_IMAGES.forex,
    };
  }
  if (
    primaryHint.includes("dxy") ||
    primaryHint.includes("usd/chf") ||
    primaryHint.includes("usd/cad") ||
    primaryHint.includes("aud/usd") ||
    primaryHint.includes("nzd/usd") ||
    primaryHint.includes("dollar") ||
    primaryHint.includes("usd")
  ) {
    return {
      primary: EDITORIAL_IMAGES.dxy,
      secondary: EDITORIAL_IMAGES.forex,
    };
  }

  // 2. Check combined text (headline + market)
  if (combined.includes("bitcoin") || combined.includes("btc")) {
    return { primary: EDITORIAL_IMAGES.bitcoin, secondary: EDITORIAL_IMAGES.crypto };
  }
  if (combined.includes("ethereum") || combined.includes("eth")) {
    return { primary: EDITORIAL_IMAGES.ethereum, secondary: EDITORIAL_IMAGES.crypto };
  }
  if (combined.includes("solana") || combined.includes("sol")) {
    return { primary: EDITORIAL_IMAGES.solana, secondary: EDITORIAL_IMAGES.crypto };
  }
  if (combined.includes("argent") || combined.includes("silver") || combined.includes("xag")) {
    return { primary: EDITORIAL_IMAGES.silver, secondary: EDITORIAL_IMAGES.gold };
  }
  if (combined.includes("cuivre") || combined.includes("copper")) {
    return { primary: EDITORIAL_IMAGES.copper, secondary: EDITORIAL_IMAGES.commodities };
  }
  if (combined.includes("gold") || combined.includes("xau") || /\bor\b/.test(combined)) {
    return { primary: EDITORIAL_IMAGES.gold, secondary: EDITORIAL_IMAGES.dxy };
  }
  if (combined.includes("gaz") || combined.includes("ngas")) {
    return { primary: EDITORIAL_IMAGES.naturalGas, secondary: EDITORIAL_IMAGES.commodities };
  }
  if (combined.includes("pétrole") || combined.includes("petrole") || combined.includes("wti") || combined.includes("brent")) {
    return { primary: EDITORIAL_IMAGES.commodities, secondary: EDITORIAL_IMAGES.hero };
  }
  if (combined.includes("nasdaq") || combined.includes("s&p") || combined.includes("cac 40") || combined.includes("dax") || combined.includes("dow jones")) {
    return { primary: EDITORIAL_IMAGES.indices, secondary: EDITORIAL_IMAGES.hero };
  }
  if (combined.includes("nvidia") || combined.includes("apple") || combined.includes("tesla") || combined.includes("microsoft") || combined.includes("lvmh")) {
    return { primary: EDITORIAL_IMAGES.stocks, secondary: EDITORIAL_IMAGES.indices };
  }
  if (combined.includes("euro") || combined.includes("eur/usd")) {
    return { primary: EDITORIAL_IMAGES.eurusd, secondary: EDITORIAL_IMAGES.forex };
  }
  if (combined.includes("livre") || combined.includes("gbp")) {
    return { primary: EDITORIAL_IMAGES.gbpusd, secondary: EDITORIAL_IMAGES.forex };
  }
  if (combined.includes("yen") || combined.includes("jpy")) {
    return { primary: EDITORIAL_IMAGES.usdjpy, secondary: EDITORIAL_IMAGES.forex };
  }
  if (combined.includes("dollar") || combined.includes("dxy") || combined.includes("fed")) {
    return { primary: EDITORIAL_IMAGES.dxy, secondary: EDITORIAL_IMAGES.forex };
  }

  return getEditorialImagePair(fallbackTheme);
}

export function getEditorialImagePair(theme: VisualTheme): {
  primary: string;
  secondary: string;
} {
  switch (theme) {
    case "gold":
      return {
        primary: EDITORIAL_IMAGES.gold,
        secondary: EDITORIAL_IMAGES.dxy,
      };
    case "forex":
      return {
        primary: EDITORIAL_IMAGES.eurusd,
        secondary: EDITORIAL_IMAGES.forex,
      };
    case "crypto":
      return {
        primary: EDITORIAL_IMAGES.bitcoin,
        secondary: EDITORIAL_IMAGES.crypto,
      };
    case "commodities":
      return {
        primary: EDITORIAL_IMAGES.commodities,
        secondary: EDITORIAL_IMAGES.gold,
      };
    default:
      return {
        primary: EDITORIAL_IMAGES.indices,
        secondary: EDITORIAL_IMAGES.hero,
      };
  }
}

export const CATEGORY_LABELS: Record<MarketCategory, string> = {
  "or-matieres": "Or & Matières",
  forex: "Forex",
  crypto: "Crypto",
  indices: "Indices",
  actions: "Actions",
};

export const FEATURED_MARKETS: FeaturedMarket[] = [
  // =========================================================================
  // 1. OR, MÉTAUX & MATIÈRES PREMIÈRES (8 marchés)
  // =========================================================================
  {
    symbol: "XAU/USD",
    name: "Or (Spot Gold)",
    query: "Or XAU/USD cours et actualités",
    category: "or-matieres",
    categoryLabel: "Or & Matières",
    visualTheme: "gold",
    tagline: "Valeur refuge mondiale face aux taux réels et au dollar.",
    keyDrivers: "Taux Fed · Banques centrales · Géopolitique",
    sessionNote: "Forte liquidité Londres & New York",
  },
  {
    symbol: "XAG/USD",
    name: "Argent (Spot Silver)",
    query: "Argent XAG/USD matières premières actualités",
    category: "or-matieres",
    categoryLabel: "Or & Matières",
    visualTheme: "gold",
    tagline: "Métal hybride à la croisée du refuge monétaire et de l'industrie.",
    keyDrivers: "Corrélation Or · Industrie solaire · USD",
    sessionNote: "Amplitude supérieure à l'Or",
  },
  {
    symbol: "WTI",
    name: "Pétrole Brut WTI",
    query: "Pétrole WTI Brent OPEP actualités",
    category: "or-matieres",
    categoryLabel: "Or & Matières",
    visualTheme: "commodities",
    tagline: "Référence pétrolière américaine dictée par l'OPEP+ et les stocks EIA.",
    keyDrivers: "OPEP+ · Stocks EIA · Demande US",
    sessionNote: "Volatilité mercredi (stocks US)",
  },
  {
    symbol: "BRENT",
    name: "Pétrole Brent (Mer du Nord)",
    query: "Pétrole Brent baril OPEP actualités",
    category: "or-matieres",
    categoryLabel: "Or & Matières",
    visualTheme: "commodities",
    tagline: "Baromètre mondial du brut maritime et des tensions énergétiques.",
    keyDrivers: "OPEP+ · Moyen-Orient · Demande Chine",
    sessionNote: "Référence internationale énergie",
  },
  {
    symbol: "NGAS",
    name: "Gaz Naturel (Natural Gas)",
    query: "Gaz naturel NGAS cours énergie actualités",
    category: "or-matieres",
    categoryLabel: "Or & Matières",
    visualTheme: "commodities",
    tagline: "Marché énergétique nerveux sensible à la météo et aux stocks GNL.",
    keyDrivers: "Stocks hebdo US · Météo · Exportations GNL",
    sessionNote: "Forte volatilité saisonnière",
  },
  {
    symbol: "COPPER",
    name: "Cuivre (Copper)",
    query: "Cuivre Copper métaux industriels Chine actualités",
    category: "or-matieres",
    categoryLabel: "Or & Matières",
    visualTheme: "commodities",
    tagline: "Indicateur avancé de la croissance industrielle et de l'électrification.",
    keyDrivers: "PMI Chine · Transition énergétique · Stocks LME",
    sessionNote: "Baromètre conjoncture mondiale",
  },
  {
    symbol: "XPT/USD",
    name: "Platine (Platinum)",
    query: "Platine XPT/USD métaux précieux actualités",
    category: "or-matieres",
    categoryLabel: "Or & Matières",
    visualTheme: "gold",
    tagline: "Métal précieux rare lié à l'automobile, l'hydrogène et l'offre minière.",
    keyDrivers: "Production Afrique du Sud · Industrie · Or",
    sessionNote: "Spreads plus larges hors Londres",
  },
  {
    symbol: "COFFEE",
    name: "Café Arabica (Coffee)",
    query: "Café Arabica matières premières agricoles actualités",
    category: "or-matieres",
    categoryLabel: "Or & Matières",
    visualTheme: "commodities",
    tagline: "Matière agricole phare influencée par le climat au Brésil et le réal.",
    keyDrivers: "Récoltes Brésil · Stocks ICE · Météo",
    sessionNote: "Session US matières agricoles",
  },

  // =========================================================================
  // 2. FOREX — PAIRES MAJEURES, MINEURES & DXY (12 marchés)
  // =========================================================================
  {
    symbol: "EUR/USD",
    name: "Euro / Dollar US",
    query: "EUR/USD Forex BCE Fed actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "La paire la plus échangée au monde, reflet du duel BCE / Fed.",
    keyDrivers: "Différentiel de taux · Inflation CPI · NFP",
    sessionNote: "Pic de volume 14h30 – 17h00 CET",
  },
  {
    symbol: "GBP/USD",
    name: "Livre Sterling / Dollar",
    query: "GBP/USD Forex Banque d'Angleterre actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "Paire dynamique très réactive aux annonces de la Bank of England.",
    keyDrivers: "BoE · Inflation UK · Croissance britannique",
    sessionNote: "Session Londres très active",
  },
  {
    symbol: "USD/JPY",
    name: "Dollar US / Yen Japonais",
    query: "USD/JPY Forex Banque du Japon BoJ actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "Thermomètre des taux obligataires US et du carry trade mondial.",
    keyDrivers: "BoJ · Taux US 10 ans · Interventions Yen",
    sessionNote: "Actif dès la session Tokyo",
  },
  {
    symbol: "DXY",
    name: "Indice Dollar US (DXY)",
    query: "Dollar américain DXY Fed actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "Boussole centrale qui influence l'Or, le Forex, les Indices et les Cryptos.",
    keyDrivers: "Rendements US 10 ans · FOMC · Emploi US",
    sessionNote: "Indicateur directeur multi-marchés",
  },
  {
    symbol: "USD/CHF",
    name: "Dollar US / Franc Suisse",
    query: "USD/CHF Forex Banque nationale suisse BNS actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "Paire défensive opposant le billet vert au statut refuge du franc suisse.",
    keyDrivers: "BNS · Aversion au risque · Corrélation EUR/USD",
    sessionNote: "Forte liquidité session Europe",
  },
  {
    symbol: "AUD/USD",
    name: "Dollar Australien / Dollar US",
    query: "AUD/USD Forex RBA matières premières actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "Devise liée aux matières premières, à la Chine et aux décisions de la RBA.",
    keyDrivers: "RBA · Minerai de fer · Croissance Chine",
    sessionNote: "Très actif session Asie & Sydney",
  },
  {
    symbol: "USD/CAD",
    name: "Dollar US / Dollar Canadien",
    query: "USD/CAD Forex Banque du Canada pétrole actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "Paire nord-américaine étroitement corrélée à l'évolution du pétrole brut.",
    keyDrivers: "Banque du Canada · Cours WTI · Emploi US/CA",
    sessionNote: "Pic d'activité session New York",
  },
  {
    symbol: "NZD/USD",
    name: "Dollar Néo-Zélandais / USD",
    query: "NZD/USD Forex RBNZ actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "Devise sensible à l'appétit au risque global et à la politique de la RBNZ.",
    keyDrivers: "RBNZ · Exportations agricoles · Appétit risque",
    sessionNote: "Session Océanie & New York",
  },
  {
    symbol: "EUR/GBP",
    name: "Euro / Livre Sterling",
    query: "EUR/GBP Forex BCE BoE actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "Cross européen technique arbitrant l'écart économique Zone Euro / Royaume-Uni.",
    keyDrivers: "BCE vs BoE · PMI Europe/UK · Taux européens",
    sessionNote: "Mouvements propres session Europe",
  },
  {
    symbol: "EUR/JPY",
    name: "Euro / Yen Japonais",
    query: "EUR/JPY Forex BCE BoJ actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "Cross majeur très apprécié en trading intraday pour ses tendances franches.",
    keyDrivers: "BCE · BoJ · Sentiment boursier mondial",
    sessionNote: "Forte amplitude Tokyo & Londres",
  },
  {
    symbol: "GBP/JPY",
    name: "Livre Sterling / Yen Japonais",
    query: "GBP/JPY Forex BoE BoJ volatilité actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "L'un des cross les plus volatils du Forex, privilégié par les traders actifs.",
    keyDrivers: "BoE · BoJ · Risque global & carry trade",
    sessionNote: "Très forte amplitude intraday",
  },
  {
    symbol: "EUR/CHF",
    name: "Euro / Franc Suisse",
    query: "EUR/CHF Forex BCE BNS actualités",
    category: "forex",
    categoryLabel: "Forex",
    visualTheme: "forex",
    tagline: "Paire européenne de faible volatilité reflétant le stress financier en Europe.",
    keyDrivers: "BNS · BCE · Flux refuges européens",
    sessionNote: "Spreads serrés session Europe",
  },

  // =========================================================================
  // 3. CRYPTOMONNAIES MAJEURES (10 marchés)
  // =========================================================================
  {
    symbol: "BTC/USD",
    name: "Bitcoin",
    query: "Bitcoin BTC actualités marché crypto",
    category: "crypto",
    categoryLabel: "Crypto",
    visualTheme: "crypto",
    tagline: "Actif numérique phare porté par les ETF Spot et la liquidité mondiale.",
    keyDrivers: "Flux ETF · Liquidité USD · On-chain",
    sessionNote: "Marché ouvert 24h/24 et 7j/7",
  },
  {
    symbol: "ETH/USD",
    name: "Ethereum",
    query: "Ethereum ETH actualités marché crypto",
    category: "crypto",
    categoryLabel: "Crypto",
    visualTheme: "crypto",
    tagline: "Infrastructure majeure des contrats intelligents, du staking et de la DeFi.",
    keyDrivers: "Activité Layer 2 · ETF ETH · Ratio ETH/BTC",
    sessionNote: "Marché ouvert 24h/24 et 7j/7",
  },
  {
    symbol: "SOL/USD",
    name: "Solana",
    query: "Solana SOL actualités marché crypto",
    category: "crypto",
    categoryLabel: "Crypto",
    visualTheme: "crypto",
    tagline: "Réseau à haute vélocité très réactif aux phases d'appétit au risque.",
    keyDrivers: "Volumes DEX · Écosystème · Bêta élevé",
    sessionNote: "Forte volatilité intraday 24/7",
  },
  {
    symbol: "XRP/USD",
    name: "Ripple (XRP)",
    query: "XRP Ripple actualités marché crypto",
    category: "crypto",
    categoryLabel: "Crypto",
    visualTheme: "crypto",
    tagline: "Actif dédié aux paiements transfrontaliers et très sensible aux annonces régulatoires.",
    keyDrivers: "Régulation US · Partenariats bancaires · Volumes",
    sessionNote: "Marché ouvert 24h/24 et 7j/7",
  },
  {
    symbol: "BNB/USD",
    name: "BNB",
    query: "BNB Binance Chain actualités crypto",
    category: "crypto",
    categoryLabel: "Crypto",
    visualTheme: "crypto",
    tagline: "Jeton utilitaire central de l'écosystème BNB Chain et des échanges mondiaux.",
    keyDrivers: "Volumes d'échanges · Burn trimestriel · DeFi",
    sessionNote: "Marché ouvert 24h/24 et 7j/7",
  },
  {
    symbol: "ADA/USD",
    name: "Cardano",
    query: "Cardano ADA actualités marché crypto",
    category: "crypto",
    categoryLabel: "Crypto",
    visualTheme: "crypto",
    tagline: "Blockchain Proof-of-Stake orientée gouvernance décentralisée et recherche.",
    keyDrivers: "Mises à jour réseau · TVL DeFi · Cycle altcoins",
    sessionNote: "Marché ouvert 24h/24 et 7j/7",
  },
  {
    symbol: "AVAX/USD",
    name: "Avalanche",
    query: "Avalanche AVAX actualités marché crypto",
    category: "crypto",
    categoryLabel: "Crypto",
    visualTheme: "crypto",
    tagline: "Plateforme de sous-réseaux prisée pour la tokenisation d'actifs (RWA).",
    keyDrivers: "Tokenisation RWA · Partenariats · DeFi",
    sessionNote: "Marché ouvert 24h/24 et 7j/7",
  },
  {
    symbol: "DOGE/USD",
    name: "Dogecoin",
    query: "Dogecoin DOGE actualités marché crypto",
    category: "crypto",
    categoryLabel: "Crypto",
    visualTheme: "crypto",
    tagline: "Crypto communautaire à très forte liquidité, baromètre du sentiment retail.",
    keyDrivers: "Sentiment social · Volumes spot · Cycle BTC",
    sessionNote: "Forte volatilité 24h/24",
  },
  {
    symbol: "LINK/USD",
    name: "Chainlink",
    query: "Chainlink LINK oracles RWA actualités crypto",
    category: "crypto",
    categoryLabel: "Crypto",
    visualTheme: "crypto",
    tagline: "Standard mondial des oracles blockchain reliant finance traditionnelle et DeFi.",
    keyDrivers: "Protocole CCIP · Banques · Tokenisation",
    sessionNote: "Marché ouvert 24h/24 et 7j/7",
  },
  {
    symbol: "TON/USD",
    name: "Toncoin",
    query: "Toncoin TON Telegram actualités crypto",
    category: "crypto",
    categoryLabel: "Crypto",
    visualTheme: "crypto",
    tagline: "Réseau intégré à l'écosystème Telegram porté par l'adoption grand public.",
    keyDrivers: "Mini-apps Telegram · Activité wallets · Liquidité",
    sessionNote: "Marché ouvert 24h/24 et 7j/7",
  },

  // =========================================================================
  // 4. INDICES BOURSIERS MONDIAUX (8 marchés)
  // =========================================================================
  {
    symbol: "NAS100",
    name: "Nasdaq 100 (US100)",
    query: "Nasdaq 100 NAS100 indice technologique US actualités",
    category: "indices",
    categoryLabel: "Indices",
    visualTheme: "macro",
    tagline: "Indice phare des 100 géants technologiques américains (IA, cloud, semi-conducteurs).",
    keyDrivers: "Résultats Big Tech · Taux US · IA",
    sessionNote: "Pic de volume 15h30 – 22h00 CET",
  },
  {
    symbol: "SPX500",
    name: "S&P 500 (US500)",
    query: "S&P 500 SPX500 Wall Street actualités",
    category: "indices",
    categoryLabel: "Indices",
    visualTheme: "macro",
    tagline: "Référence absolue de Wall Street regroupant les 500 plus grandes entreprises US.",
    keyDrivers: "Fed · Bénéfices trimestriels · PIB & Emploi US",
    sessionNote: "Ouverture cash Wall Street 15h30",
  },
  {
    symbol: "US30",
    name: "Dow Jones 30 (US30)",
    query: "Dow Jones US30 Wall Street actualités",
    category: "indices",
    categoryLabel: "Indices",
    visualTheme: "macro",
    tagline: "Indice historique des 30 valeurs industrielles et financières américaines.",
    keyDrivers: "Rotation sectorielle · Banques US · Industrie",
    sessionNote: "Forte liquidité session New York",
  },
  {
    symbol: "US2000",
    name: "Russell 2000 (US2000)",
    query: "Russell 2000 small caps US actualités",
    category: "indices",
    categoryLabel: "Indices",
    visualTheme: "macro",
    tagline: "Baromètre des petites et moyennes capitalisations américaines, très sensible aux taux.",
    keyDrivers: "Baisse des taux Fed · Crédit bancaire · Économie US",
    sessionNote: "Très réactif aux annonces Fed",
  },
  {
    symbol: "CAC40",
    name: "CAC 40 (Bourse de Paris)",
    query: "CAC 40 Bourse de Paris Euronext actualités",
    category: "indices",
    categoryLabel: "Indices",
    visualTheme: "macro",
    tagline: "Indice vedette français dominé par le luxe, l'énergie et l'industrie mondiale.",
    keyDrivers: "Luxe & Chine · BCE · Résultats Paris",
    sessionNote: "Session Euronext 09h00 – 17h30",
  },
  {
    symbol: "DAX40",
    name: "DAX 40 (GER40 Allemagne)",
    query: "DAX 40 GER40 Bourse Francfort actualités",
    category: "indices",
    categoryLabel: "Indices",
    visualTheme: "macro",
    tagline: "Moteur boursier européen très prisé pour le trading intraday dès 9h00.",
    keyDrivers: "Industrie allemande · BCE · Indice ZEW/IFO",
    sessionNote: "Très actif ouverture 09h00 CET",
  },
  {
    symbol: "UK100",
    name: "FTSE 100 (Londres)",
    query: "FTSE 100 UK100 Bourse de Londres actualités",
    category: "indices",
    categoryLabel: "Indices",
    visualTheme: "macro",
    tagline: "Indice britannique riche en majors énergétiques, minières et financières.",
    keyDrivers: "Pétrole & Mines · Livre Sterling · BoE",
    sessionNote: "Session Londres 09h00 – 17h30",
  },
  {
    symbol: "JP225",
    name: "Nikkei 225 (Japon)",
    query: "Nikkei 225 JP225 Bourse de Tokyo actualités",
    category: "indices",
    categoryLabel: "Indices",
    visualTheme: "macro",
    tagline: "Grand indice asiatique fortement lié au Yen japonais et aux exportateurs tech.",
    keyDrivers: "Taux BoJ · Niveau USD/JPY · Semi-conducteurs",
    sessionNote: "Forte liquidité session Tokyo",
  },

  // =========================================================================
  // 5. ACTIONS MAJEURES US & EUROPE (10 marchés)
  // =========================================================================
  {
    symbol: "NVDA",
    name: "Nvidia",
    query: "Nvidia NVDA action bourse IA actualités",
    category: "actions",
    categoryLabel: "Actions",
    visualTheme: "macro",
    tagline: "Leader mondial des puces IA et moteur central de la volatilité du Nasdaq.",
    keyDrivers: "Demande data centers · Résultats · Marges GPU",
    sessionNote: "Action la plus tradée à Wall Street",
  },
  {
    symbol: "AAPL",
    name: "Apple",
    query: "Apple AAPL action bourse actualités",
    category: "actions",
    categoryLabel: "Actions",
    visualTheme: "macro",
    tagline: "Géant technologique mondial suivi pour ses ventes iPhone, Services et rachats d'actions.",
    keyDrivers: "Ventes Chine · Services · Innovations IA",
    sessionNote: "Liquidité massive session US",
  },
  {
    symbol: "TSLA",
    name: "Tesla",
    query: "Tesla TSLA action bourse actualités",
    category: "actions",
    categoryLabel: "Actions",
    visualTheme: "macro",
    tagline: "Valeur à bêta élevé combinant véhicules électriques, stockage énergie et conduite autonome.",
    keyDrivers: "Livraisons trimestrielles · Robotaxi · Marges auto",
    sessionNote: "Forte amplitude intraday US",
  },
  {
    symbol: "MSFT",
    name: "Microsoft",
    query: "Microsoft MSFT action bourse Azure IA actualités",
    category: "actions",
    categoryLabel: "Actions",
    visualTheme: "macro",
    tagline: "Pilier institutionnel du cloud Azure et de l'intelligence artificielle d'entreprise.",
    keyDrivers: "Croissance Azure · Capex IA · Entreprises",
    sessionNote: "Session Nasdaq 15h30 – 22h00",
  },
  {
    symbol: "AMZN",
    name: "Amazon",
    query: "Amazon AMZN action bourse AWS actualités",
    category: "actions",
    categoryLabel: "Actions",
    visualTheme: "macro",
    tagline: "Double moteur e-commerce mondial et cloud AWS à forte rentabilité opérationnelle.",
    keyDrivers: "Croissance AWS · Consommation US · Publicité",
    sessionNote: "Session Nasdaq 15h30 – 22h00",
  },
  {
    symbol: "META",
    name: "Meta Platforms",
    query: "Meta Platforms action bourse publicité IA actualités",
    category: "actions",
    categoryLabel: "Actions",
    visualTheme: "macro",
    tagline: "Géant de la publicité numérique et des modèles IA ouverts à forte génération de cash.",
    keyDrivers: "Revenus pubs · Utilisateurs actifs · Investissements IA",
    sessionNote: "Session Nasdaq 15h30 – 22h00",
  },
  {
    symbol: "GOOGL",
    name: "Alphabet (Google)",
    query: "Alphabet GOOGL Google action bourse actualités",
    category: "actions",
    categoryLabel: "Actions",
    visualTheme: "macro",
    tagline: "Leader mondial de la recherche, de YouTube et du Cloud en accélération.",
    keyDrivers: "Search & YouTube · Google Cloud · Régulation",
    sessionNote: "Session Nasdaq 15h30 – 22h00",
  },
  {
    symbol: "LVMH",
    name: "LVMH (Moët Hennessy)",
    query: "LVMH action bourse Paris luxe actualités",
    category: "actions",
    categoryLabel: "Actions",
    visualTheme: "macro",
    tagline: "Première capitalisation française et baromètre mondial du secteur du luxe.",
    keyDrivers: "Demande Chine & US · Mode & Maroquinerie · Euro",
    sessionNote: "Euronext Paris 09h00 – 17h30",
  },
  {
    symbol: "TTE",
    name: "TotalEnergies",
    query: "TotalEnergies TTE action bourse Paris pétrole actualités",
    category: "actions",
    categoryLabel: "Actions",
    visualTheme: "commodities",
    tagline: "Major multi-énergies du CAC 40 liée au Brent, au GNL et aux dividendes.",
    keyDrivers: "Cours Brent · Marges raffinage · GNL",
    sessionNote: "Euronext Paris 09h00 – 17h30",
  },
  {
    symbol: "AIR",
    name: "Airbus",
    query: "Airbus AIR action bourse aéronautique actualités",
    category: "actions",
    categoryLabel: "Actions",
    visualTheme: "macro",
    tagline: "Champion européen de l'aéronautique porté par un carnet de commandes historique.",
    keyDrivers: "Cadences de livraisons · Chaîne logistique · Défense",
    sessionNote: "Euronext Paris 09h00 – 17h30",
  },
];

export const SEARCH_SUGGESTIONS: Array<{
  symbol: string;
  name: string;
  query: string;
  category: MarketCategory;
}> = [
  ...FEATURED_MARKETS.map((m) => ({
    symbol: m.symbol,
    name: m.name,
    query: m.query,
    category: m.category,
  })),
  // Additional popular trading app instruments available directly via search
  {
    symbol: "EUR/AUD",
    name: "Euro / Dollar Australien",
    query: "EUR/AUD Forex BCE RBA actualités",
    category: "forex",
  },
  {
    symbol: "AUD/JPY",
    name: "Dollar Australien / Yen",
    query: "AUD/JPY Forex RBA BoJ actualités",
    category: "forex",
  },
  {
    symbol: "CAD/JPY",
    name: "Dollar Canadien / Yen",
    query: "CAD/JPY Forex pétrole BoJ actualités",
    category: "forex",
  },
  {
    symbol: "XPD/USD",
    name: "Palladium",
    query: "Palladium XPD/USD métaux précieux actualités",
    category: "or-matieres",
  },
  {
    symbol: "WHEAT",
    name: "Blé (Wheat)",
    query: "Blé Wheat matières premières agricoles actualités",
    category: "or-matieres",
  },
  {
    symbol: "COCOA",
    name: "Cacao (Cocoa)",
    query: "Cacao Cocoa cours matières premières actualités",
    category: "or-matieres",
  },
  {
    symbol: "LTC/USD",
    name: "Litecoin",
    query: "Litecoin LTC actualités marché crypto",
    category: "crypto",
  },
  {
    symbol: "DOT/USD",
    name: "Polkadot",
    query: "Polkadot DOT actualités marché crypto",
    category: "crypto",
  },
  {
    symbol: "SUI/USD",
    name: "Sui Network",
    query: "Sui SUI actualités marché crypto",
    category: "crypto",
  },
  {
    symbol: "HSI",
    name: "Hang Seng (Hong Kong)",
    query: "Hang Seng HSI bourse Hong Kong Chine actualités",
    category: "indices",
  },
  {
    symbol: "AMD",
    name: "AMD (Advanced Micro Devices)",
    query: "AMD action bourse semi-conducteurs IA actualités",
    category: "actions",
  },
  {
    symbol: "NFLX",
    name: "Netflix",
    query: "Netflix NFLX action bourse actualités",
    category: "actions",
  },
  {
    symbol: "BNP",
    name: "BNP Paribas",
    query: "BNP Paribas action bourse Paris banque actualités",
    category: "actions",
  },
];

export interface StrategyPlaybook {
  id: string;
  level: StrategyLevel;
  levelTitle: string;
  marketFocus: string;
  marketQuery: string;
  title: string;
  horizon: string;
  riskRule: string;
  summary: string;
  setupRules: string[];
  avoidList: string[];
  visualTheme: VisualTheme;
}

export const STRATEGY_PLAYBOOKS: StrategyPlaybook[] = [
  {
    id: "deb-gold-trend",
    level: "debutant",
    levelTitle: "Débutant",
    marketFocus: "Or (XAU/USD)",
    marketQuery: "Or XAU/USD cours et actualités",
    title: "Suivi de tendance sur repli journalier",
    horizon: "H4 / Journalier (D1)",
    riskRule: "0,5 % à 1 % max par position · Levier faible",
    summary:
      "Attendre qu'une nouvelle macroéconomique confirme la tendance de fond de l'Or, puis intervenir uniquement après un repli calme vers un support ou la moyenne mobile 50.",
    setupRules: [
      "Identifier la tendance dominante en Journalier (prix au-dessus ou en dessous de la MM50).",
      "Ne jamais entrer dans la minute qui suit une annonce américaine (CPI, NFP, Fed) : laisser la volatilité retomber 30 à 60 minutes.",
      "Placer le Stop-Loss sous le dernier creux structurel avant de calculer la taille du lot.",
      "Viser un objectif minimum de 2 fois le risque engagé (ratio 1:2).",
    ],
    avoidList: [
      "Courir après une grande bougie verte ou rouge déjà partie de 30 $.",
      "Déplacer son Stop-Loss plus loin quand la position passe en perte.",
    ],
    visualTheme: "gold",
  },
  {
    id: "deb-forex-structure",
    level: "debutant",
    levelTitle: "Débutant",
    marketFocus: "Forex (EUR/USD & DXY)",
    marketQuery: "EUR/USD Forex BCE Fed actualités",
    title: "Rebond sur zone clé validée par le Dollar (DXY)",
    horizon: "H4 / Journalier (D1)",
    riskRule: "0,5 % à 1 % max · 1 à 2 trades par semaine",
    summary:
      "Utiliser l'Indice Dollar (DXY) comme filtre directionnel simple : quand le DXY recule sur résistance, privilégier les achats prudents sur EUR/USD à proximité d'un support horizontal net.",
    setupRules: [
      "Tracer uniquement 2 supports et 2 résistances majeurs visibles en D1.",
      "Vérifier que la direction du DXY est bien inverse à votre scénario EUR/USD.",
      "Attendre une bougie de rejet clôturée en H4 avant de prendre position.",
    ],
    avoidList: [
      "Multiplier les paires corrélées (EUR/USD + GBP/USD + AUD/USD en même temps), ce qui triple le risque réel sur le Dollar.",
      "Trader en période creuse de nuit avec des spreads élargis.",
    ],
    visualTheme: "forex",
  },
  {
    id: "int-crypto-retest",
    level: "intermediaire",
    levelTitle: "Intermédiaire",
    marketFocus: "Crypto (BTC / ETH / SOL)",
    marketQuery: "Bitcoin BTC actualités marché crypto",
    title: "Cassure & Retest sur catalyseur ETF ou macro",
    horizon: "H1 / H4",
    riskRule: "1 % max · Prise de profit partielle à TP1 (50 %)",
    summary:
      "Exploiter l'accélération post-actualité sur Bitcoin ou Solana sans subir les fausses cassures : laisser le prix franchir la résistance avec volume, puis entrer sur le retest propre du niveau cassé.",
    setupRules: [
      "Valider une clôture H1 nette au-dessus de la zone de consolidation avec pic de volume.",
      "Attendre le retour du prix sur l'ancienne résistance devenue support (polarité).",
      "Sécuriser 50 % de la position au premier objectif et remonter le Stop au point d'entrée.",
      "Conserver le solde vers l'extension Fibonacci ou le prochain sommet hebdomadaire.",
    ],
    avoidList: [
      "Utiliser un effet de levier supérieur à x3 sur les altcoins (SOL) en journée de forte volatilité.",
      "Ignorer la tendance de Bitcoin lors d'un trade sur Ethereum ou Solana.",
    ],
    visualTheme: "crypto",
  },
  {
    id: "int-oil-event",
    level: "intermediaire",
    levelTitle: "Intermédiaire",
    marketFocus: "Pétrole Brut (WTI)",
    marketQuery: "Pétrole WTI Brent OPEP actualités",
    title: "Range & Breakout post-stocks hebdomadaires",
    horizon: "M30 / H1",
    riskRule: "1 % max · Invalidation stricte hors range",
    summary:
      "Cadrer la boîte de volatilité formée avant une annonce OPEP+ ou les stocks américains EIA, puis suivre la sortie directionnelle confirmée en clôture H1.",
    setupRules: [
      "Délimiter le plus haut et le plus bas de la session européenne avant la publication.",
      "Attendre la fin du premier balayage de liquidité post-annonce.",
      "Entrer dans le sens de l'impulsion confirmée avec Stop derrière le pivot central du range.",
    ],
    avoidList: [
      "Laisser des ordres en attente serrés juste avant le chiffre EIA (risque de slippage).",
    ],
    visualTheme: "commodities",
  },
  {
    id: "pro-liquidity-sweep",
    level: "avance",
    levelTitle: "Avancé / Pro",
    marketFocus: "Or (XAU/USD) & USD/JPY",
    marketQuery: "Or XAU/USD cours et actualités",
    title: "Chasse de liquidité (Liquidity Sweep) & Corrélation Taux US",
    horizon: "M15 / H1 aligné H4",
    riskRule: "0,75 % à 1,25 % · Ratio cible 1:3+",
    summary:
      "Repérer les prises de liquidité au-delà des sommets/creux de la veille pendant l'ouverture de New York, confirmées par une divergence sur le DXY et les rendements US à 10 ans.",
    setupRules: [
      "Cartographier la liquidité externe (sommet/creux de la session asiatique et de la veille).",
      "Observer un dépassement rapide suivi d'une réintégration immédiate (CHoCH en M15).",
      "Confirmer l'absence de poursuite sur le DXY ou les rendements US10Y.",
      "Exécuter sur le retour en zone de déséquilibre (FVG / Order Block) avec stop serré hors mèche.",
    ],
    avoidList: [
      "Anticiper le retournement avant la cassure de structure interne (CHoCH).",
      "Oublier de couper l'exposition avant un discours imprévu de la Fed ou de la BoJ.",
    ],
    visualTheme: "gold",
  },
  {
    id: "pro-indices-opening",
    level: "avance",
    levelTitle: "Avancé / Pro",
    marketFocus: "Nasdaq 100 (NAS100) & Nvidia",
    marketQuery: "Nasdaq 100 NAS100 indice technologique US actualités",
    title: "Opening Range Breakout (15h30) & Flux Big Tech",
    horizon: "M5 / M15 cadré H1",
    riskRule: "0,75 % à 1 % · Ratio cible 1:2,5+",
    summary:
      "Exploiter l'impulsion institutionnelle des 15 premières minutes à l'ouverture de Wall Street sur le Nasdaq 100, filtrée par la force relative de Nvidia, Apple et Microsoft.",
    setupRules: [
      "Tracer le plus haut et le plus bas des 15 premières minutes de Wall Street (15h30–15h45 CET).",
      "Attendre une cassure avec clôture M5 nette alignée avec le biais de NVDA et des taux US10Y.",
      "Entrer sur le pullback vers le VWAP ou le bord du range d'ouverture.",
    ],
    avoidList: [
      "Prendre position dans les 3 premières minutes d'ouverture où les spreads et mèches sont erratiques.",
    ],
    visualTheme: "macro",
  },
];
