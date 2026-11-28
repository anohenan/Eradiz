import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { MarketCategory } from "../types/market";

export type AppLanguage = "fr" | "en" | "es" | "de" | "pt" | "it";

export interface LanguageOption {
  code: AppLanguage;
  shortLabel: string;
  nativeName: string;
  tvLocale: string;
  tvSubdomain: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: "fr",
    shortLabel: "FR",
    nativeName: "Français",
    tvLocale: "fr",
    tvSubdomain: "fr",
  },
  {
    code: "en",
    shortLabel: "EN",
    nativeName: "English",
    tvLocale: "en",
    tvSubdomain: "www",
  },
  {
    code: "es",
    shortLabel: "ES",
    nativeName: "Español",
    tvLocale: "es",
    tvSubdomain: "es",
  },
  {
    code: "de",
    shortLabel: "DE",
    nativeName: "Deutsch",
    tvLocale: "de_DE",
    tvSubdomain: "de",
  },
  {
    code: "pt",
    shortLabel: "PT",
    nativeName: "Português",
    tvLocale: "br",
    tvSubdomain: "br",
  },
  {
    code: "it",
    shortLabel: "IT",
    nativeName: "Italiano",
    tvLocale: "it",
    tvSubdomain: "it",
  },
];

export interface UITranslations {
  languageLabel: string;
  nav: {
    home: string;
    markets: string;
    strategies: string;
    bookmarks: string;
    signIn: string;
    signOut: string;
    liveMarkets: string;
    account: string;
  };
  categories: Record<MarketCategory, string>;
  search: {
    heroPlaceholder: string;
    compactPlaceholder: string;
    analyze: string;
    searching: string;
    suggestedMarkets: string;
    clearSearch: string;
  };
  home: {
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    quickAccess: string;
    statMarketsSuffix: string;
    statMarketsDesc: string;
    statWebTitle: string;
    statWebDesc: string;
    statLevelsTitle: string;
    statLevelsDesc: string;
    statChartsTitle: string;
    statChartsDesc: string;
    featuredKicker: string;
    featuredTitle: string;
    filterAll: string;
    newsAction: string;
    showFlagshipOnly: string;
    showAllMarketsPrefix: string;
    showAllMarketsSuffix: string;
    methodKicker: string;
    methodTitle: string;
    methodSubtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    exploreStrategies: string;
    tileCommoditiesLabel: string;
    tileCommoditiesDesc: string;
    tileForexDesc: string;
    tileCryptoDesc: string;
    tileIndicesLabel: string;
    tileIndicesDesc: string;
  };
  auth: {
    secureMemberArea: string;
    welcomeKicker: string;
    newAccountKicker: string;
    recoveryKicker: string;
    loginTitle: string;
    registerTitle: string;
    resetTitle: string;
    loginSubtitle: string;
    registerSubtitle: string;
    resetSubtitle: string;
    tabLogin: string;
    tabRegister: string;
    googleContinue: string;
    googleRegister: string;
    orEmail: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    forgotPassword: string;
    passwordPlaceholder: string;
    submitLogin: string;
    submitRegister: string;
    submitReset: string;
    backToLogin: string;
    noAccountYet: string;
    registerFree: string;
    alreadyRegistered: string;
    signInNow: string;
    bottomSyncNote: string;
    leftKicker: string;
    leftHeadline: string;
    leftSubtitle: string;
    leftP1Label: string;
    leftP1Title: string;
    leftP1Desc: string;
    leftP2Label: string;
    leftP2Title: string;
    leftP2Desc: string;
    leftP3Label: string;
    leftP3Title: string;
    leftP3Desc: string;
    leftDisclaimer: string;
    sessionChecking: string;
  };
  marketView: {
    chooseTitle: string;
    chooseSubtitlePrefix: string;
    chooseSubtitleSuffix: string;
    volatility: string;
    catalysts: string;
    liveSpotPrice: string;
    indicativePrice: string;
    biasBullish: string;
    biasBearish: string;
    biasNeutral: string;
    following: string;
    follow: string;
    refresh: string;
    updating: string;
    sourceEngines: string;
    recentNewsTitle: string;
    recentNewsSubtitle: string;
    readArticleCta: string;
    liveWebSources: string;
    retry: string;
    loadErrorTitle: string;
  };
  tradingView: {
    titlePrefix: string;
    toolsSubtitle: string;
    tabChart: string;
    tabSignals: string;
    fullscreen: string;
    exitFullscreen: string;
    presetClean: string;
    escToExit: string;
    openOnTv: string;
    loadingFeed: string;
  };
  footer: {
    disclaimer: string;
  };
}

const TRANSLATIONS: Record<AppLanguage, UITranslations> = {
  fr: {
    languageLabel: "Langue",
    nav: {
      home: "Accueil",
      markets: "Marchés",
      strategies: "Stratégies",
      bookmarks: "Favoris",
      signIn: "Connexion",
      signOut: "Déconnexion",
      liveMarkets: "Marchés en direct",
      account: "Compte",
    },
    categories: {
      "or-matieres": "Or & Matières",
      forex: "Forex",
      crypto: "Crypto",
      indices: "Indices",
      actions: "Actions",
    },
    search: {
      heroPlaceholder:
        "Rechercher un marché : Or (XAU/USD), EUR/USD, Bitcoin, Nasdaq, Nvidia...",
      compactPlaceholder:
        "Changer de marché : XAU/USD, EUR/USD, Bitcoin, Solana, Pétrole, Nasdaq...",
      analyze: "Analyser",
      searching: "Recherche...",
      suggestedMarkets: "Marchés suggérés",
      clearSearch: "Effacer la recherche",
    },
    home: {
      heroKicker:
        "Veille marchés · Or & Matières · Forex · Crypto · Indices · Actions",
      heroTitle: "Décryptez chaque marché avant de prendre position.",
      heroSubtitle:
        "Tapez le nom d'un actif pour consulter les actualités internet du moment. Cliquez sur une nouvelle pour lire un dossier éditorial complet, analyser le graphique TradingView et appliquer des stratégies calibrées pour débutants, intermédiaires ou traders avancés.",
      quickAccess: "Accès direct :",
      statMarketsSuffix: "marchés",
      statMarketsDesc:
        "Forex, Matières premières, Cryptos, Indices et Actions couverts",
      statWebTitle: "Web en direct",
      statWebDesc:
        "Actualités sourcées et réactualisées automatiquement chaque heure",
      statLevelsTitle: "3 niveaux",
      statLevelsDesc:
        "Plans d'exécution Débutant, Intermédiaire et Avancé / Pro",
      statChartsTitle: "TradingView Live",
      statChartsDesc:
        "Graphiques interactifs plein écran, signaux, supports et résistances",
      featuredKicker: "Marchés phares",
      featuredTitle: "Sélectionnez un marché pour ouvrir ses actualités",
      filterAll: "Tous",
      newsAction: "Actualités",
      showFlagshipOnly: "Afficher uniquement la sélection phare",
      showAllMarketsPrefix: "Afficher tous les",
      showAllMarketsSuffix: "marchés de trading",
      methodKicker: "Comment fonctionne Eradiz",
      methodTitle: "De l'actualité brute au plan d'exécution structuré",
      methodSubtitle:
        "Plutôt que de lire dix articles contradictoires, Eradiz croise les informations récentes du web pour vous livrer un dossier clair, chiffré et actionnable.",
      step1Title: "01. Veille internet ciblée par marché",
      step1Desc:
        "Chaque recherche interroge les actualités récentes sur l'Or, le Dollar, les paires Forex, les Indices ou les Cryptos et identifie le biais fondamental du moment.",
      step2Title: "02. Dossier éditorial & graphiques TradingView",
      step2Desc:
        "Au clic sur une actualité, Eradiz ouvre un dossier complet en plein écran accompagné d'un graphique interactif des supports, résistances et scénarios.",
      step3Title: "03. Stratégies calibrées selon votre niveau",
      step3Desc:
        "Basculez entre Débutant, Intermédiaire et Avancé pour obtenir la zone d'entrée, le Stop-Loss, les objectifs et les pièges à éviter.",
      exploreStrategies: "Explorer le guide des stratégies",
      tileCommoditiesLabel: "Or · Argent · Pétrole · Matières premières",
      tileCommoditiesDesc:
        "Suivi des banques centrales, stocks énergétiques et métaux refuges",
      tileForexDesc: "12 paires majeures et mineures · Fed, BCE, BoE, BoJ",
      tileCryptoDesc: "10 cryptomonnaies majeures · Flux ETF et cycles 24/7",
      tileIndicesLabel: "Indices & Actions",
      tileIndicesDesc: "Wall Street, Europe, Asie & Big Tech",
    },
    auth: {
      secureMemberArea: "Espace membre sécurisé",
      welcomeKicker: "Bienvenue sur Eradiz",
      newAccountKicker: "Nouveau compte",
      recoveryKicker: "Récupération d'accès",
      loginTitle: "Connexion",
      registerTitle: "Créer un compte",
      resetTitle: "Mot de passe oublié",
      loginSubtitle:
        "Connectez-vous avec Google ou par e-mail pour accéder à l'ensemble des marchés et graphiques.",
      registerSubtitle:
        "Rejoignez Eradiz pour suivre vos actifs favoris et sauvegarder vos dossiers éditoriaux.",
      resetSubtitle:
        "Indiquez votre adresse e-mail pour recevoir un lien de réinitialisation.",
      tabLogin: "Connexion",
      tabRegister: "Inscription",
      googleContinue: "Continuer avec Google",
      googleRegister: "S'inscrire avec Google",
      orEmail: "ou avec votre e-mail",
      nameLabel: "Prénom ou pseudo",
      namePlaceholder: "Ex. Yann",
      emailLabel: "Adresse e-mail",
      passwordLabel: "Mot de passe",
      confirmPasswordLabel: "Confirmer le mot de passe",
      confirmPasswordPlaceholder: "Répétez votre mot de passe",
      forgotPassword: "Mot de passe oublié ?",
      passwordPlaceholder: "6 caractères minimum",
      submitLogin: "Se connecter par e-mail",
      submitRegister: "Créer mon compte",
      submitReset: "Envoyer le lien",
      backToLogin: "Retour à la connexion",
      noAccountYet: "Pas encore de compte ?",
      registerFree: "S'inscrire gratuitement",
      alreadyRegistered: "Déjà inscrit sur Eradiz ?",
      signInNow: "Se connecter",
      bottomSyncNote:
        "Synchronisation sécurisée de vos favoris et analyses.",
      leftKicker: "Plateforme d'analyse financière & trading",
      leftHeadline:
        "Toute l'actualité des marchés, les graphiques TradingView et vos stratégies en direct.",
      leftSubtitle:
        "Suivez plus de 48 marchés mondiaux, analysez chaque catalyseur macroéconomique réactualisé toutes les heures et appliquez des plans adaptés à votre niveau.",
      leftP1Label: "01. Couverture",
      leftP1Title: "48+ actifs mondiaux",
      leftP1Desc: "Or, Matières, Forex, Cryptos, Indices et Actions.",
      leftP2Label: "02. Technique",
      leftP2Title: "TradingView intégré",
      leftP2Desc: "Chandeliers, indicateurs et signaux en temps réel.",
      leftP3Label: "03. Exécution",
      leftP3Title: "Débutant à Pro",
      leftP3Desc: "Entrées, Stop-Loss et objectifs TP1/TP2 détaillés.",
      leftDisclaimer: "Information & pédagogie — Aucun conseil financier",
      sessionChecking: "Vérification de votre session…",
    },
    marketView: {
      chooseTitle: "Choisissez un marché à analyser",
      chooseSubtitlePrefix:
        "Tapez n'importe quel actif mondial dans la barre ci-dessus ou sélectionnez directement l'un des",
      chooseSubtitleSuffix: "marchés de trading ci-dessous.",
      volatility: "Volatilité",
      catalysts: "Catalyseurs clés :",
      liveSpotPrice: "Cours spot en direct",
      indicativePrice: "Niveau indicatif observé",
      biasBullish: "Biais Haussier",
      biasBearish: "Biais Baissier",
      biasNeutral: "Biais Neutre",
      following: "Suivi",
      follow: "Suivre",
      refresh: "Actualiser",
      updating: "Mise à jour…",
      sourceEngines: "Moteurs sources :",
      recentNewsTitle: "Actualités internet récentes",
      recentNewsSubtitle:
        "Cliquez sur une actualité pour générer son dossier éditorial complet, son graphique et ses stratégies par niveau.",
      readArticleCta: "Lire l'article, graphique & stratégies",
      liveWebSources: "Sources web consultées en direct",
      retry: "Réessayer",
      loadErrorTitle: "Impossible de charger les actualités",
    },
    tradingView: {
      titlePrefix: "Analyse technique interactive",
      toolsSubtitle: "Outils de tracé & indicateurs TradingView",
      tabChart: "Graphique",
      tabSignals: "Signaux",
      fullscreen: "Plein écran",
      exitFullscreen: "Quitter",
      presetClean: "Épuré",
      escToExit: "Échap pour quitter",
      openOnTv: "Ouvrir sur TradingView",
      loadingFeed: "Chargement du flux TradingView",
    },
    footer: {
      disclaimer:
        "Avertissement sur les risques : Eradiz publie des synthèses d'actualités, visualisations techniques et stratégies à visée strictement informative et pédagogique. Ces contenus ne constituent pas un conseil en investissement personnalisé.",
    },
  },
  en: {
    languageLabel: "Language",
    nav: {
      home: "Home",
      markets: "Markets",
      strategies: "Strategies",
      bookmarks: "Saved",
      signIn: "Sign in",
      signOut: "Sign out",
      liveMarkets: "Live Markets",
      account: "Account",
    },
    categories: {
      "or-matieres": "Gold & Commodities",
      forex: "Forex",
      crypto: "Crypto",
      indices: "Indices",
      actions: "Stocks",
    },
    search: {
      heroPlaceholder:
        "Search any market: Gold (XAU/USD), EUR/USD, Bitcoin, Nasdaq, Nvidia...",
      compactPlaceholder:
        "Switch market: XAU/USD, EUR/USD, Bitcoin, Solana, Crude Oil, Nasdaq...",
      analyze: "Analyze",
      searching: "Searching...",
      suggestedMarkets: "Suggested markets",
      clearSearch: "Clear search",
    },
    home: {
      heroKicker:
        "Market Intelligence · Gold & Commodities · Forex · Crypto · Indices · Stocks",
      heroTitle: "Decode every market before taking a position.",
      heroSubtitle:
        "Type any asset name to browse real-time web news. Click any headline to open a complete editorial briefing, inspect the interactive TradingView chart, and apply strategies tailored for beginner, intermediate, or advanced traders.",
      quickAccess: "Quick access:",
      statMarketsSuffix: "markets",
      statMarketsDesc:
        "Forex, Commodities, Cryptocurrencies, Indices, and Stocks covered",
      statWebTitle: "Live Web",
      statWebDesc:
        "Multi-source financial news automatically refreshed every hour",
      statLevelsTitle: "3 levels",
      statLevelsDesc:
        "Beginner, Intermediate, and Advanced / Pro execution playbooks",
      statChartsTitle: "TradingView Live",
      statChartsDesc:
        "Full-screen interactive charts, technical signals, supports & resistances",
      featuredKicker: "Flagship markets",
      featuredTitle: "Select a market to open live news & charts",
      filterAll: "All",
      newsAction: "News",
      showFlagshipOnly: "Show flagship selection only",
      showAllMarketsPrefix: "Show all",
      showAllMarketsSuffix: "trading markets",
      methodKicker: "How Eradiz works",
      methodTitle: "From raw market headlines to a structured trading plan",
      methodSubtitle:
        "Instead of sifting through ten conflicting articles, Eradiz synthesizes live web intelligence into a clear, actionable briefing.",
      step1Title: "01. Targeted live news per market",
      step1Desc:
        "Every search scans live headlines across Gold, the US Dollar, Forex pairs, Indices, or Crypto and extracts the core macro bias.",
      step2Title: "02. Full briefing & interactive TradingView charts",
      step2Desc:
        "Clicking any headline opens a dedicated full-screen dossier with live candlestick charts, key technical levels, and price scenarios.",
      step3Title: "03. Strategies matched to your experience",
      step3Desc:
        "Switch seamlessly between Beginner, Intermediate, and Advanced to view entry zones, stop-loss levels, targets, and pitfalls to avoid.",
      exploreStrategies: "Explore strategy playbooks",
      tileCommoditiesLabel: "Gold · Silver · Oil · Commodities",
      tileCommoditiesDesc:
        "Central bank flows, energy inventories, and safe-haven metals",
      tileForexDesc: "12 major & minor FX pairs · Fed, ECB, BoE, BoJ",
      tileCryptoDesc: "10 major cryptocurrencies · ETF flows & 24/7 cycles",
      tileIndicesLabel: "Indices & Stocks",
      tileIndicesDesc: "Wall Street, Europe, Asia & Big Tech",
    },
    auth: {
      secureMemberArea: "Secure member access",
      welcomeKicker: "Welcome to Eradiz",
      newAccountKicker: "New account",
      recoveryKicker: "Account recovery",
      loginTitle: "Sign in",
      registerTitle: "Create an account",
      resetTitle: "Forgot password",
      loginSubtitle:
        "Sign in with Google or email to access all live markets, TradingView charts, and editorial briefings.",
      registerSubtitle:
        "Join Eradiz to track your favorite assets and sync your saved briefings across devices.",
      resetSubtitle:
        "Enter your email address to receive a secure password reset link.",
      tabLogin: "Sign in",
      tabRegister: "Sign up",
      googleContinue: "Continue with Google",
      googleRegister: "Sign up with Google",
      orEmail: "or with your email",
      nameLabel: "First name or username",
      namePlaceholder: "e.g. Alex",
      emailLabel: "Email address",
      passwordLabel: "Password",
      confirmPasswordLabel: "Confirm password",
      confirmPasswordPlaceholder: "Re-enter your password",
      forgotPassword: "Forgot password?",
      passwordPlaceholder: "At least 6 characters",
      submitLogin: "Sign in with email",
      submitRegister: "Create my account",
      submitReset: "Send reset link",
      backToLogin: "Back to sign in",
      noAccountYet: "Don't have an account yet?",
      registerFree: "Sign up for free",
      alreadyRegistered: "Already have an Eradiz account?",
      signInNow: "Sign in",
      bottomSyncNote: "Secure cloud sync for your watchlist and briefings.",
      leftKicker: "Financial intelligence & trading platform",
      leftHeadline:
        "Live market news, interactive TradingView charts, and actionable strategies in one place.",
      leftSubtitle:
        "Track 48+ global markets, analyze hourly refreshed macro catalysts, and apply structured plans tailored to your trading level.",
      leftP1Label: "01. Coverage",
      leftP1Title: "48+ global assets",
      leftP1Desc: "Gold, Commodities, Forex, Crypto, Indices, and Stocks.",
      leftP2Label: "02. Technicals",
      leftP2Title: "Built-in TradingView",
      leftP2Desc: "Interactive candlesticks, indicators, and live signals.",
      leftP3Label: "03. Execution",
      leftP3Title: "Beginner to Pro",
      leftP3Desc: "Clear entries, Stop-Loss, and TP1/TP2 objectives.",
      leftDisclaimer: "Informational & educational — Not financial advice",
      sessionChecking: "Verifying your session…",
    },
    marketView: {
      chooseTitle: "Choose a market to analyze",
      chooseSubtitlePrefix:
        "Type any global asset in the search bar above or directly select one of the",
      chooseSubtitleSuffix: "trading markets below.",
      volatility: "Volatility",
      catalysts: "Key catalysts:",
      liveSpotPrice: "Live spot price",
      indicativePrice: "Observed indicative level",
      biasBullish: "Bullish Bias",
      biasBearish: "Bearish Bias",
      biasNeutral: "Neutral Bias",
      following: "Following",
      follow: "Follow",
      refresh: "Refresh",
      updating: "Updating…",
      sourceEngines: "Source engines:",
      recentNewsTitle: "Latest web news",
      recentNewsSubtitle:
        "Click any news item to open its full editorial dossier, interactive chart, and level-based strategies.",
      readArticleCta: "Read dossier, chart & strategies",
      liveWebSources: "Live web sources consulted",
      retry: "Retry",
      loadErrorTitle: "Unable to load market news",
    },
    tradingView: {
      titlePrefix: "Interactive technical analysis",
      toolsSubtitle: "TradingView drawing tools & indicators",
      tabChart: "Chart",
      tabSignals: "Signals",
      fullscreen: "Full screen",
      exitFullscreen: "Exit",
      presetClean: "Clean",
      escToExit: "Esc to exit",
      openOnTv: "Open on TradingView",
      loadingFeed: "Loading TradingView feed",
    },
    footer: {
      disclaimer:
        "Risk warning: Eradiz publishes news digests, technical visualizations, and trading frameworks strictly for informational and educational purposes. Nothing on this platform constitutes personalized investment advice.",
    },
  },
  es: {
    languageLabel: "Idioma",
    nav: {
      home: "Inicio",
      markets: "Mercados",
      strategies: "Estrategias",
      bookmarks: "Favoritos",
      signIn: "Iniciar sesión",
      signOut: "Salir",
      liveMarkets: "Mercados en vivo",
      account: "Cuenta",
    },
    categories: {
      "or-matieres": "Oro y Materias",
      forex: "Forex",
      crypto: "Cripto",
      indices: "Índices",
      actions: "Acciones",
    },
    search: {
      heroPlaceholder:
        "Buscar un mercado: Oro (XAU/USD), EUR/USD, Bitcoin, Nasdaq, Nvidia...",
      compactPlaceholder:
        "Cambiar de mercado: XAU/USD, EUR/USD, Bitcoin, Solana, Petróleo, Nasdaq...",
      analyze: "Analizar",
      searching: "Buscando...",
      suggestedMarkets: "Mercados sugeridos",
      clearSearch: "Borrar búsqueda",
    },
    home: {
      heroKicker:
        "Inteligencia de mercado · Oro y Materias · Forex · Cripto · Índices · Acciones",
      heroTitle: "Analiza cada mercado antes de abrir una posición.",
      heroSubtitle:
        "Escribe el nombre de un activo para consultar las noticias web en directo. Haz clic en cualquier noticia para abrir un informe completo, ver el gráfico TradingView y aplicar estrategias para principiantes, intermedios o avanzados.",
      quickAccess: "Acceso rápido:",
      statMarketsSuffix: "mercados",
      statMarketsDesc:
        "Forex, Materias primas, Criptomonedas, Índices y Acciones",
      statWebTitle: "Web en vivo",
      statWebDesc:
        "Noticias financieras actualizadas automáticamente cada hora",
      statLevelsTitle: "3 niveles",
      statLevelsDesc:
        "Planes de ejecución Principiante, Intermedio y Avanzado / Pro",
      statChartsTitle: "TradingView Live",
      statChartsDesc:
        "Gráficos interactivos en pantalla completa, señales y niveles clave",
      featuredKicker: "Mercados destacados",
      featuredTitle: "Selecciona un mercado para abrir sus noticias y gráficos",
      filterAll: "Todos",
      newsAction: "Noticias",
      showFlagshipOnly: "Mostrar solo la selección destacada",
      showAllMarketsPrefix: "Mostrar los",
      showAllMarketsSuffix: "mercados de trading",
      methodKicker: "Cómo funciona Eradiz",
      methodTitle: "De la noticia en bruto al plan de trading estructurado",
      methodSubtitle:
        "En lugar de leer diez artículos contradictorios, Eradiz sintetiza las noticias recientes en un informe claro y accionable.",
      step1Title: "01. Seguimiento web por mercado",
      step1Desc:
        "Cada búsqueda analiza las noticias recientes de Oro, Dólar, Forex, Índices o Cripto e identifica el sesgo fundamental.",
      step2Title: "02. Informe completo y gráficos TradingView",
      step2Desc:
        "Al hacer clic en una noticia, Eradiz abre un informe en pantalla completa con gráficos interactivos y escenarios técnicos.",
      step3Title: "03. Estrategias adaptadas a tu nivel",
      step3Desc:
        "Alterna entre Principiante, Intermedio y Avanzado para ver zonas de entrada, Stop-Loss, objetivos y errores a evitar.",
      exploreStrategies: "Explorar guía de estrategias",
      tileCommoditiesLabel: "Oro · Plata · Petróleo · Materias primas",
      tileCommoditiesDesc:
        "Bancos centrales, inventarios energéticos y metales refugio",
      tileForexDesc: "12 pares mayores y menores · Fed, BCE, BoE, BoJ",
      tileCryptoDesc: "10 criptomonedas principales · Flujos ETF 24/7",
      tileIndicesLabel: "Índices y Acciones",
      tileIndicesDesc: "Wall Street, Europa, Asia y Big Tech",
    },
    auth: {
      secureMemberArea: "Acceso seguro",
      welcomeKicker: "Bienvenido a Eradiz",
      newAccountKicker: "Nueva cuenta",
      recoveryKicker: "Recuperar acceso",
      loginTitle: "Iniciar sesión",
      registerTitle: "Crear cuenta",
      resetTitle: "Restablecer contraseña",
      loginSubtitle:
        "Inicia sesión con Google o correo electrónico para acceder a todos los mercados y gráficos.",
      registerSubtitle:
        "Únete a Eradiz para seguir tus activos favoritos y guardar tus informes.",
      resetSubtitle:
        "Introduce tu correo para recibir un enlace seguro de restablecimiento.",
      tabLogin: "Iniciar sesión",
      tabRegister: "Registrarse",
      googleContinue: "Continuar con Google",
      googleRegister: "Registrarse con Google",
      orEmail: "o con tu correo electrónico",
      nameLabel: "Nombre o alias",
      namePlaceholder: "Ej. Carlos",
      emailLabel: "Correo electrónico",
      passwordLabel: "Contraseña",
      confirmPasswordLabel: "Confirmar contraseña",
      confirmPasswordPlaceholder: "Repite tu contraseña",
      forgotPassword: "¿Olvidaste tu contraseña?",
      passwordPlaceholder: "Mínimo 6 caracteres",
      submitLogin: "Entrar con correo",
      submitRegister: "Crear mi cuenta",
      submitReset: "Enviar enlace",
      backToLogin: "Volver a iniciar sesión",
      noAccountYet: "¿Aún no tienes cuenta?",
      registerFree: "Regístrate gratis",
      alreadyRegistered: "¿Ya tienes cuenta en Eradiz?",
      signInNow: "Iniciar sesión",
      bottomSyncNote: "Sincronización segura de tus favoritos y análisis.",
      leftKicker: "Plataforma de análisis financiero y trading",
      leftHeadline:
        "Noticias de mercados en vivo, gráficos TradingView y estrategias claras en un solo lugar.",
      leftSubtitle:
        "Sigue más de 48 mercados globales, analiza catalizadores actualizados cada hora y aplica planes adaptados a tu nivel.",
      leftP1Label: "01. Cobertura",
      leftP1Title: "48+ activos globales",
      leftP1Desc: "Oro, Materias, Forex, Cripto, Índices y Acciones.",
      leftP2Label: "02. Técnico",
      leftP2Title: "TradingView integrado",
      leftP2Desc: "Velas interactivas, indicadores y señales en vivo.",
      leftP3Label: "03. Ejecución",
      leftP3Title: "Principiante a Pro",
      leftP3Desc: "Entradas, Stop-Loss y objetivos TP1/TP2 detallados.",
      leftDisclaimer: "Contenido informativo y educativo — No es asesoría financiera",
      sessionChecking: "Verificando tu sesión…",
    },
    marketView: {
      chooseTitle: "Elige un mercado para analizar",
      chooseSubtitlePrefix:
        "Escribe cualquier activo en la barra superior o selecciona directamente uno de los",
      chooseSubtitleSuffix: "mercados disponibles.",
      volatility: "Volatilidad",
      catalysts: "Catalizadores clave:",
      liveSpotPrice: "Precio spot en vivo",
      indicativePrice: "Nivel indicativo observado",
      biasBullish: "Sesgo Alcista",
      biasBearish: "Sesgo Bajista",
      biasNeutral: "Sesgo Neutral",
      following: "Siguiendo",
      follow: "Seguir",
      refresh: "Actualizar",
      updating: "Actualizando…",
      sourceEngines: "Fuentes activas:",
      recentNewsTitle: "Noticias web recientes",
      recentNewsSubtitle:
        "Haz clic en una noticia para abrir su informe completo, gráfico y estrategias por nivel.",
      readArticleCta: "Leer informe, gráfico y estrategias",
      liveWebSources: "Fuentes web consultadas",
      retry: "Reintentar",
      loadErrorTitle: "No se pudieron cargar las noticias",
    },
    tradingView: {
      titlePrefix: "Análisis técnico interactivo",
      toolsSubtitle: "Herramientas de dibujo e indicadores TradingView",
      tabChart: "Gráfico",
      tabSignals: "Señales",
      fullscreen: "Pantalla completa",
      exitFullscreen: "Salir",
      presetClean: "Limpio",
      escToExit: "Esc para salir",
      openOnTv: "Abrir en TradingView",
      loadingFeed: "Cargando flujo TradingView",
    },
    footer: {
      disclaimer:
        "Aviso de riesgo: Eradiz publica resúmenes de noticias, visualizaciones técnicas y estrategias con fines estrictamente informativos y educativos. No constituye asesoramiento financiero personalizado.",
    },
  },
  de: {
    languageLabel: "Sprache",
    nav: {
      home: "Startseite",
      markets: "Märkte",
      strategies: "Strategien",
      bookmarks: "Favoriten",
      signIn: "Anmelden",
      signOut: "Abmelden",
      liveMarkets: "Live-Märkte",
      account: "Konto",
    },
    categories: {
      "or-matieres": "Gold & Rohstoffe",
      forex: "Forex",
      crypto: "Krypto",
      indices: "Indizes",
      actions: "Aktien",
    },
    search: {
      heroPlaceholder:
        "Markt suchen: Gold (XAU/USD), EUR/USD, Bitcoin, Nasdaq, Nvidia...",
      compactPlaceholder:
        "Markt wechseln: XAU/USD, EUR/USD, Bitcoin, Solana, Öl, Nasdaq...",
      analyze: "Analysieren",
      searching: "Suche...",
      suggestedMarkets: "Vorgeschlagene Märkte",
      clearSearch: "Suche löschen",
    },
    home: {
      heroKicker:
        "Marktanalyse · Gold & Rohstoffe · Forex · Krypto · Indizes · Aktien",
      heroTitle: "Jeden Markt verstehen, bevor Sie eine Position eröffnen.",
      heroSubtitle:
        "Geben Sie ein Asset ein, um aktuelle Web-Nachrichten zu sehen. Klicken Sie auf eine Meldung für ein vollständiges Briefing, interaktive TradingView-Charts und Strategien für Einsteiger, Fortgeschrittene und Profis.",
      quickAccess: "Direktzugriff:",
      statMarketsSuffix: "Märkte",
      statMarketsDesc:
        "Forex, Rohstoffe, Kryptowährungen, Indizes und Aktien abgedeckt",
      statWebTitle: "Live-Web",
      statWebDesc: "Finanznachrichten automatisch stündlich aktualisiert",
      statLevelsTitle: "3 Stufen",
      statLevelsDesc: "Einsteiger-, Fortgeschrittenen- und Pro-Handelspläne",
      statChartsTitle: "TradingView Live",
      statChartsDesc:
        "Vollbild-Charts, technische Signale, Unterstützungen & Widerstände",
      featuredKicker: "Top-Märkte",
      featuredTitle: "Wählen Sie einen Markt für Live-News & Charts",
      filterAll: "Alle",
      newsAction: "News",
      showFlagshipOnly: "Nur Top-Auswahl anzeigen",
      showAllMarketsPrefix: "Alle",
      showAllMarketsSuffix: "Handelsmärkte anzeigen",
      methodKicker: "So funktioniert Eradiz",
      methodTitle: "Von aktuellen Marktnachrichten zum klaren Handelsplan",
      methodSubtitle:
        "Statt zehn widersprüchliche Artikel zu lesen, bündelt Eradiz aktuelle Web-Daten in einem strukturierten Briefing.",
      step1Title: "01. Gezielte Live-News je Markt",
      step1Desc:
        "Jede Suche scannt aktuelle Meldungen zu Gold, Dollar, Forex, Indizes oder Krypto und erkennt den Makro-Trend.",
      step2Title: "02. Briefing & TradingView-Charts",
      step2Desc:
        "Ein Klick öffnet ein Vollbild-Dossier mit interaktiven Candlestick-Charts, Schlüsselmarken und Szenarien.",
      step3Title: "03. Strategien passend zu Ihrem Niveau",
      step3Desc:
        "Wechseln Sie zwischen Einsteiger, Fortgeschritten und Pro für Einstiegszonen, Stop-Loss und Kursziele.",
      exploreStrategies: "Strategie-Guide entdecken",
      tileCommoditiesLabel: "Gold · Silber · Öl · Rohstoffe",
      tileCommoditiesDesc:
        "Zentralbanken, Energielagerbestände und Edelmetalle",
      tileForexDesc: "12 Major- & Minor-Paare · Fed, EZB, BoE, BoJ",
      tileCryptoDesc: "10 führende Kryptowährungen · ETF-Zuflüsse 24/7",
      tileIndicesLabel: "Indizes & Aktien",
      tileIndicesDesc: "Wall Street, Europa, Asien & Big Tech",
    },
    auth: {
      secureMemberArea: "Sicherer Mitgliederbereich",
      welcomeKicker: "Willkommen bei Eradiz",
      newAccountKicker: "Neues Konto",
      recoveryKicker: "Zugang wiederherstellen",
      loginTitle: "Anmelden",
      registerTitle: "Konto erstellen",
      resetTitle: "Passwort zurücksetzen",
      loginSubtitle:
        "Melden Sie sich mit Google oder E-Mail an, um auf alle Märkte und Live-Charts zuzugreifen.",
      registerSubtitle:
        "Erstellen Sie ein Konto, um Favoriten und Briefings geräteübergreifend zu speichern.",
      resetSubtitle:
        "Geben Sie Ihre E-Mail-Adresse ein, um einen sicheren Reset-Link zu erhalten.",
      tabLogin: "Anmelden",
      tabRegister: "Registrieren",
      googleContinue: "Mit Google fortfahren",
      googleRegister: "Mit Google registrieren",
      orEmail: "oder per E-Mail",
      nameLabel: "Vorname oder Benutzername",
      namePlaceholder: "z. B. Lukas",
      emailLabel: "E-Mail-Adresse",
      passwordLabel: "Passwort",
      confirmPasswordLabel: "Passwort bestätigen",
      confirmPasswordPlaceholder: "Passwort wiederholen",
      forgotPassword: "Passwort vergessen?",
      passwordPlaceholder: "Mindestens 6 Zeichen",
      submitLogin: "Per E-Mail anmelden",
      submitRegister: "Konto erstellen",
      submitReset: "Link senden",
      backToLogin: "Zurück zur Anmeldung",
      noAccountYet: "Noch kein Konto?",
      registerFree: "Kostenlos registrieren",
      alreadyRegistered: "Bereits bei Eradiz registriert?",
      signInNow: "Anmelden",
      bottomSyncNote:
        "Sichere Cloud-Synchronisierung Ihrer Favoriten und Analysen.",
      leftKicker: "Finanzanalyse- & Trading-Plattform",
      leftHeadline:
        "Aktuelle Marktnachrichten, TradingView-Charts und klare Strategien an einem Ort.",
      leftSubtitle:
        "Verfolgen Sie 48+ globale Märkte, stündlich aktualisierte Katalysatoren und strukturierte Handelspläne.",
      leftP1Label: "01. Abdeckung",
      leftP1Title: "48+ globale Assets",
      leftP1Desc: "Gold, Rohstoffe, Forex, Krypto, Indizes und Aktien.",
      leftP2Label: "02. Charttechnik",
      leftP2Title: "TradingView integriert",
      leftP2Desc: "Interaktive Charts, Indikatoren und Live-Signale.",
      leftP3Label: "03. Umsetzung",
      leftP3Title: "Einsteiger bis Pro",
      leftP3Desc: "Einstiege, Stop-Loss und TP1/TP2-Ziele im Detail.",
      leftDisclaimer: "Information & Bildung — Keine Anlageberatung",
      sessionChecking: "Sitzung wird überprüft…",
    },
    marketView: {
      chooseTitle: "Wählen Sie einen Markt zur Analyse",
      chooseSubtitlePrefix:
        "Geben Sie ein beliebiges Asset oben ein oder wählen Sie direkt einen der",
      chooseSubtitleSuffix: "Handelsmärkte aus.",
      volatility: "Volatilität",
      catalysts: "Wichtige Treiber:",
      liveSpotPrice: "Live-Spotkurs",
      indicativePrice: "Indikatives Niveau",
      biasBullish: "Bullische Tendenz",
      biasBearish: "Bärische Tendenz",
      biasNeutral: "Neutrale Tendenz",
      following: "Verfolgt",
      follow: "Folgen",
      refresh: "Aktualisieren",
      updating: "Wird aktualisiert…",
      sourceEngines: "Datenquellen:",
      recentNewsTitle: "Aktuelle Web-Nachrichten",
      recentNewsSubtitle:
        "Klicken Sie auf eine Nachricht für das vollständige Dossier, Charts und Strategien.",
      readArticleCta: "Dossier, Chart & Strategien lesen",
      liveWebSources: "Verwendete Webquellen",
      retry: "Erneut versuchen",
      loadErrorTitle: "Nachrichten konnten nicht geladen werden",
    },
    tradingView: {
      titlePrefix: "Interaktive technische Analyse",
      toolsSubtitle: "TradingView Zeichenwerkzeuge & Indikatoren",
      tabChart: "Chart",
      tabSignals: "Signale",
      fullscreen: "Vollbild",
      exitFullscreen: "Schließen",
      presetClean: "Klar",
      escToExit: "Esc zum Beenden",
      openOnTv: "Auf TradingView öffnen",
      loadingFeed: "TradingView-Feed wird geladen",
    },
    footer: {
      disclaimer:
        "Risikohinweis: Eradiz veröffentlicht Nachrichtenübersichten, technische Visualisierungen und Strategien ausschließlich zu Informations- und Bildungszwecken. Keine individuelle Anlageberatung.",
    },
  },
  pt: {
    languageLabel: "Idioma",
    nav: {
      home: "Início",
      markets: "Mercados",
      strategies: "Estratégias",
      bookmarks: "Favoritos",
      signIn: "Entrar",
      signOut: "Sair",
      liveMarkets: "Mercados ao vivo",
      account: "Conta",
    },
    categories: {
      "or-matieres": "Ouro e Commodities",
      forex: "Forex",
      crypto: "Cripto",
      indices: "Índices",
      actions: "Ações",
    },
    search: {
      heroPlaceholder:
        "Pesquisar mercado: Ouro (XAU/USD), EUR/USD, Bitcoin, Nasdaq, Nvidia...",
      compactPlaceholder:
        "Trocar mercado: XAU/USD, EUR/USD, Bitcoin, Solana, Petróleo, Nasdaq...",
      analyze: "Analisar",
      searching: "Pesquisando...",
      suggestedMarkets: "Mercados sugeridos",
      clearSearch: "Limpar pesquisa",
    },
    home: {
      heroKicker:
        "Inteligência de mercado · Ouro e Commodities · Forex · Cripto · Índices · Ações",
      heroTitle: "Entenda cada mercado antes de abrir uma posição.",
      heroSubtitle:
        "Digite o nome de qualquer ativo para ver notícias ao vivo. Clique em uma notícia para ler um dossiê completo, analisar o gráfico TradingView e aplicar estratégias para iniciantes, intermediários ou avançados.",
      quickAccess: "Acesso rápido:",
      statMarketsSuffix: "mercados",
      statMarketsDesc:
        "Forex, Commodities, Criptomoedas, Índices e Ações cobertos",
      statWebTitle: "Web ao vivo",
      statWebDesc:
        "Notícias financeiras atualizadas automaticamente a cada hora",
      statLevelsTitle: "3 níveis",
      statLevelsDesc:
        "Planos de execução Iniciante, Intermediário e Avançado / Pro",
      statChartsTitle: "TradingView Live",
      statChartsDesc:
        "Gráficos interativos em tela cheia, sinais, suportes e resistências",
      featuredKicker: "Mercados em destaque",
      featuredTitle: "Selecione um mercado para abrir notícias e gráficos",
      filterAll: "Todos",
      newsAction: "Notícias",
      showFlagshipOnly: "Mostrar apenas a seleção principal",
      showAllMarketsPrefix: "Mostrar todos os",
      showAllMarketsSuffix: "mercados de trading",
      methodKicker: "Como o Eradiz funciona",
      methodTitle: "Da notícia bruta ao plano de execução estruturado",
      methodSubtitle:
        "Em vez de ler dez artigos contraditórios, o Eradiz cruza fontes recentes para entregar um dossiê claro e acionável.",
      step1Title: "01. Monitoramento direcionado por mercado",
      step1Desc:
        "Cada busca reúne as notícias mais recentes sobre Ouro, Dólar, Forex, Índices ou Cripto e identifica o viés macro.",
      step2Title: "02. Dossiê editorial e gráficos TradingView",
      step2Desc:
        "Ao clicar em uma notícia, o Eradiz abre um dossiê em tela cheia com gráficos interativos e cenários de preço.",
      step3Title: "03. Estratégias calibradas ao seu nível",
      step3Desc:
        "Alterne entre Iniciante, Intermediário e Avançado para ver zona de entrada, Stop-Loss, alvos e erros a evitar.",
      exploreStrategies: "Explorar guia de estratégias",
      tileCommoditiesLabel: "Ouro · Prata · Petróleo · Commodities",
      tileCommoditiesDesc:
        "Bancos centrais, estoques de energia e metais de proteção",
      tileForexDesc: "12 pares principais e cruzados · Fed, BCE, BoE, BoJ",
      tileCryptoDesc: "10 grandes criptomoedas · Fluxos de ETF 24/7",
      tileIndicesLabel: "Índices e Ações",
      tileIndicesDesc: "Wall Street, Europa, Ásia e Big Tech",
    },
    auth: {
      secureMemberArea: "Acesso seguro",
      welcomeKicker: "Bem-vindo ao Eradiz",
      newAccountKicker: "Nova conta",
      recoveryKicker: "Recuperar acesso",
      loginTitle: "Entrar",
      registerTitle: "Criar conta",
      resetTitle: "Redefinir senha",
      loginSubtitle:
        "Entre com Google ou e-mail para acessar todos os mercados e gráficos ao vivo.",
      registerSubtitle:
        "Crie sua conta no Eradiz para acompanhar ativos favoritos e salvar análises.",
      resetSubtitle:
        "Informe seu e-mail para receber um link seguro de redefinição.",
      tabLogin: "Entrar",
      tabRegister: "Cadastrar",
      googleContinue: "Continuar com Google",
      googleRegister: "Cadastrar com Google",
      orEmail: "ou com seu e-mail",
      nameLabel: "Nome ou apelido",
      namePlaceholder: "Ex. Lucas",
      emailLabel: "E-mail",
      passwordLabel: "Senha",
      confirmPasswordLabel: "Confirmar senha",
      confirmPasswordPlaceholder: "Repita sua senha",
      forgotPassword: "Esqueceu a senha?",
      passwordPlaceholder: "Mínimo 6 caracteres",
      submitLogin: "Entrar com e-mail",
      submitRegister: "Criar minha conta",
      submitReset: "Enviar link",
      backToLogin: "Voltar ao login",
      noAccountYet: "Ainda não tem conta?",
      registerFree: "Cadastre-se grátis",
      alreadyRegistered: "Já tem conta no Eradiz?",
      signInNow: "Entrar",
      bottomSyncNote: "Sincronização segura dos seus favoritos e análises.",
      leftKicker: "Plataforma de análise financeira e trading",
      leftHeadline:
        "Notícias dos mercados ao vivo, gráficos TradingView e estratégias claras em um só lugar.",
      leftSubtitle:
        "Acompanhe 48+ mercados globais, catalisadores atualizados a cada hora e planos para cada nível.",
      leftP1Label: "01. Cobertura",
      leftP1Title: "48+ ativos globais",
      leftP1Desc: "Ouro, Commodities, Forex, Cripto, Índices e Ações.",
      leftP2Label: "02. Técnica",
      leftP2Title: "TradingView integrado",
      leftP2Desc: "Candles interativos, indicadores e sinais ao vivo.",
      leftP3Label: "03. Execução",
      leftP3Title: "Iniciante a Pro",
      leftP3Desc: "Entradas, Stop-Loss e alvos TP1/TP2 detalhados.",
      leftDisclaimer: "Informativo e educativo — Não é recomendação financeira",
      sessionChecking: "Verificando sua sessão…",
    },
    marketView: {
      chooseTitle: "Escolha um mercado para analisar",
      chooseSubtitlePrefix:
        "Digite qualquer ativo acima ou selecione diretamente um dos",
      chooseSubtitleSuffix: "mercados disponíveis abaixo.",
      volatility: "Volatilidade",
      catalysts: "Catalisadores:",
      liveSpotPrice: "Preço spot ao vivo",
      indicativePrice: "Nível indicativo observado",
      biasBullish: "Viés de Alta",
      biasBearish: "Viés de Baixa",
      biasNeutral: "Viés Neutro",
      following: "Seguindo",
      follow: "Seguir",
      refresh: "Atualizar",
      updating: "Atualizando…",
      sourceEngines: "Fontes ativas:",
      recentNewsTitle: "Notícias recentes da web",
      recentNewsSubtitle:
        "Clique em uma notícia para abrir seu dossiê completo, gráfico e estratégias.",
      readArticleCta: "Ler dossiê, gráfico e estratégias",
      liveWebSources: "Fontes consultadas ao vivo",
      retry: "Tentar novamente",
      loadErrorTitle: "Não foi possível carregar as notícias",
    },
    tradingView: {
      titlePrefix: "Análise técnica interativa",
      toolsSubtitle: "Ferramentas de desenho e indicadores TradingView",
      tabChart: "Gráfico",
      tabSignals: "Sinais",
      fullscreen: "Tela cheia",
      exitFullscreen: "Sair",
      presetClean: "Limpo",
      escToExit: "Esc para sair",
      openOnTv: "Abrir no TradingView",
      loadingFeed: "Carregando feed TradingView",
    },
    footer: {
      disclaimer:
        "Aviso de risco: O Eradiz publica resumos de notícias, visualizações técnicas e estratégias com finalidade estritamente informativa e educacional. Não constitui consultoria de investimentos.",
    },
  },
  it: {
    languageLabel: "Lingua",
    nav: {
      home: "Home",
      markets: "Mercati",
      strategies: "Strategie",
      bookmarks: "Preferiti",
      signIn: "Accedi",
      signOut: "Esci",
      liveMarkets: "Mercati live",
      account: "Account",
    },
    categories: {
      "or-matieres": "Oro e Materie Prime",
      forex: "Forex",
      crypto: "Cripto",
      indices: "Indici",
      actions: "Azioni",
    },
    search: {
      heroPlaceholder:
        "Cerca un mercato: Oro (XAU/USD), EUR/USD, Bitcoin, Nasdaq, Nvidia...",
      compactPlaceholder:
        "Cambia mercato: XAU/USD, EUR/USD, Bitcoin, Solana, Petrolio, Nasdaq...",
      analyze: "Analizza",
      searching: "Ricerca...",
      suggestedMarkets: "Mercati suggeriti",
      clearSearch: "Cancella ricerca",
    },
    home: {
      heroKicker:
        "Analisi di mercato · Oro & Materie Prime · Forex · Cripto · Indici · Azioni",
      heroTitle: "Analizza ogni mercato prima di aprire una posizione.",
      heroSubtitle:
        "Digita il nome di un asset per consultare le notizie web in tempo reale. Clicca su una notizia per leggere un dossier completo, analizzare il grafico TradingView e applicare strategie per principianti, intermedi o avanzati.",
      quickAccess: "Accesso rapido:",
      statMarketsSuffix: "mercati",
      statMarketsDesc:
        "Forex, Materie prime, Criptovalute, Indici e Azioni coperti",
      statWebTitle: "Web live",
      statWebDesc:
        "Notizie finanziarie aggiornate automaticamente ogni ora",
      statLevelsTitle: "3 livelli",
      statLevelsDesc:
        "Piani operativi Principiante, Intermedio e Avanzato / Pro",
      statChartsTitle: "TradingView Live",
      statChartsDesc:
        "Grafici interattivi a schermo intero, segnali, supporti e resistenze",
      featuredKicker: "Mercati principali",
      featuredTitle: "Seleziona un mercato per aprire notizie e grafici",
      filterAll: "Tutti",
      newsAction: "Notizie",
      showFlagshipOnly: "Mostra solo la selezione principale",
      showAllMarketsPrefix: "Mostra tutti i",
      showAllMarketsSuffix: "mercati di trading",
      methodKicker: "Come funziona Eradiz",
      methodTitle: "Dalla notizia grezza al piano operativo strutturato",
      methodSubtitle:
        "Invece di leggere dieci articoli contrastanti, Eradiz sintetizza le notizie web in un dossier chiaro e operativo.",
      step1Title: "01. Monitoraggio mirato per mercato",
      step1Desc:
        "Ogni ricerca analizza le ultime notizie su Oro, Dollaro, Forex, Indici o Cripto e identifica il bias macro.",
      step2Title: "02. Dossier completo e grafici TradingView",
      step2Desc:
        "Cliccando una notizia, Eradiz apre un dossier a schermo intero con grafici interattivi e scenari di prezzo.",
      step3Title: "03. Strategie calibrate sul tuo livello",
      step3Desc:
        "Passa da Principiante a Intermedio o Avanzato per vedere zona di ingresso, Stop-Loss, target ed errori da evitare.",
      exploreStrategies: "Esplora la guida alle strategie",
      tileCommoditiesLabel: "Oro · Argento · Petrolio · Materie Prime",
      tileCommoditiesDesc:
        "Banche centrali, scorte energetiche e metalli rifugio",
      tileForexDesc: "12 coppie principali e secondarie · Fed, BCE, BoE, BoJ",
      tileCryptoDesc: "10 criptovalute principali · Flussi ETF 24/7",
      tileIndicesLabel: "Indici e Azioni",
      tileIndicesDesc: "Wall Street, Europa, Asia e Big Tech",
    },
    auth: {
      secureMemberArea: "Accesso sicuro",
      welcomeKicker: "Benvenuto su Eradiz",
      newAccountKicker: "Nuovo account",
      recoveryKicker: "Recupero accesso",
      loginTitle: "Accedi",
      registerTitle: "Crea un account",
      resetTitle: "Reimposta password",
      loginSubtitle:
        "Accedi con Google o e-mail per consultare tutti i mercati e i grafici live.",
      registerSubtitle:
        "Unisciti a Eradiz per seguire i tuoi asset preferiti e salvare i dossier.",
      resetSubtitle:
        "Inserisci la tua e-mail per ricevere un link sicuro di ripristino.",
      tabLogin: "Accedi",
      tabRegister: "Registrati",
      googleContinue: "Continua con Google",
      googleRegister: "Registrati con Google",
      orEmail: "oppure con la tua e-mail",
      nameLabel: "Nome o nickname",
      namePlaceholder: "Es. Marco",
      emailLabel: "Indirizzo e-mail",
      passwordLabel: "Password",
      confirmPasswordLabel: "Conferma password",
      confirmPasswordPlaceholder: "Ripeti la password",
      forgotPassword: "Password dimenticata?",
      passwordPlaceholder: "Almeno 6 caratteri",
      submitLogin: "Accedi con e-mail",
      submitRegister: "Crea account",
      submitReset: "Invia link",
      backToLogin: "Torna all'accesso",
      noAccountYet: "Non hai ancora un account?",
      registerFree: "Registrati gratis",
      alreadyRegistered: "Hai già un account Eradiz?",
      signInNow: "Accedi",
      bottomSyncNote: "Sincronizzazione sicura dei tuoi preferiti e analisi.",
      leftKicker: "Piattaforma di analisi finanziaria e trading",
      leftHeadline:
        "Notizie di mercato live, grafici TradingView e strategie operative in un unico posto.",
      leftSubtitle:
        "Segui oltre 48 mercati globali, catalizzatori aggiornati ogni ora e piani strutturati per ogni livello.",
      leftP1Label: "01. Copertura",
      leftP1Title: "48+ asset globali",
      leftP1Desc: "Oro, Materie prime, Forex, Cripto, Indici e Azioni.",
      leftP2Label: "02. Tecnica",
      leftP2Title: "TradingView integrato",
      leftP2Desc: "Candele interattive, indicatori e segnali live.",
      leftP3Label: "03. Esecuzione",
      leftP3Title: "Da Principiante a Pro",
      leftP3Desc: "Ingressi, Stop-Loss e target TP1/TP2 dettagliati.",
      leftDisclaimer: "Informativo e didattico — Non è consulenza finanziaria",
      sessionChecking: "Verifica sessione in corso…",
    },
    marketView: {
      chooseTitle: "Scegli un mercato da analizzare",
      chooseSubtitlePrefix:
        "Digita qualsiasi asset nella barra in alto oppure seleziona uno dei",
      chooseSubtitleSuffix: "mercati di trading qui sotto.",
      volatility: "Volatilità",
      catalysts: "Catalizzatori chiave:",
      liveSpotPrice: "Prezzo spot live",
      indicativePrice: "Livello indicativo osservato",
      biasBullish: "Bias Rialzista",
      biasBearish: "Bias Ribassista",
      biasNeutral: "Bias Neutro",
      following: "Seguito",
      follow: "Segui",
      refresh: "Aggiorna",
      updating: "Aggiornamento…",
      sourceEngines: "Motori sorgente:",
      recentNewsTitle: "Ultime notizie web",
      recentNewsSubtitle:
        "Clicca su una notizia per aprire il dossier completo, il grafico e le strategie per livello.",
      readArticleCta: "Leggi dossier, grafico e strategie",
      liveWebSources: "Fonti web consultate",
      retry: "Riprova",
      loadErrorTitle: "Impossibile caricare le notizie",
    },
    tradingView: {
      titlePrefix: "Analisi tecnica interattiva",
      toolsSubtitle: "Strumenti di disegno e indicatori TradingView",
      tabChart: "Grafico",
      tabSignals: "Segnali",
      fullscreen: "Schermo intero",
      exitFullscreen: "Esci",
      presetClean: "Pulito",
      escToExit: "Esc per uscire",
      openOnTv: "Apri su TradingView",
      loadingFeed: "Caricamento feed TradingView",
    },
    footer: {
      disclaimer:
        "Avviso sui rischi: Eradiz pubblica sintesi di notizie, grafici tecnici e strategie esclusivamente a scopo informativo e didattico. Non costituisce consulenza finanziaria personalizzata.",
    },
  },
};

const STORAGE_KEY = "eradiz_lang_v1";

interface LanguageContextValue {
  language: AppLanguage;
  languageOption: LanguageOption;
  setLanguage: (lang: AppLanguage) => void;
  t: UITranslations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function detectInitialLanguage(): AppLanguage {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as AppLanguage | null;
    if (saved && saved in TRANSLATIONS) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return "fr";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(
    detectInitialLanguage
  );

  const setLanguage = (next: AppLanguage) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    const option =
      SUPPORTED_LANGUAGES.find((l) => l.code === language) ??
      SUPPORTED_LANGUAGES[0];
    return {
      language,
      languageOption: option,
      setLanguage,
      t: TRANSLATIONS[language],
    };
  }, [language]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
