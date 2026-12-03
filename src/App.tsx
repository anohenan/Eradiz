import { useCallback, useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { ArticleDossierView } from "./components/ArticleDossierView";
import { AuthModal } from "./components/AuthModal";
import { BookmarksView } from "./components/BookmarksView";
import { Footer } from "./components/Footer";
import { HomePage } from "./components/HomePage";
import { LegalPagesView } from "./components/LegalPagesView";
import { MarketNewsView } from "./components/MarketNewsView";
import { Navbar } from "./components/Navbar";
import { StrategiesGuideView } from "./components/StrategiesGuideView";
import { auth, isFirebaseConfigured } from "./services/firebase";
import {
  generateArticleDossierApi,
  searchMarketNewsApi,
} from "./services/marketApiService";
import {
  ensureUserProfile,
  getSavedArticleDocId,
  getWatchlistDocId,
  recordMarketSearch,
  subscribeSavedArticles,
  subscribeSearchHistory,
  subscribeWatchlist,
  toggleSavedDossier,
  toggleWatchlistMarket,
  updateUserPreferredLevel,
} from "./services/userWorkspaceService";
import type {
  AppView,
  EditorialDossier,
  MarketCategory,
  MarketNewsItem,
  MarketNewsResponse,
  SavedArticleRecord,
  SearchHistoryRecord,
  StrategyLevel,
  WatchlistItemRecord,
} from "./types/market";

const ONE_HOUR_MS = 60 * 60 * 1000;
const DOSSIER_STORAGE_PREFIX = "eradiz_dossier_v1_";

function slugifyDossierId(raw: string): string {
  const clean = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return clean || "dossier";
}

function getPathForView(view: AppView, dossierSlug?: string): string {
  switch (view) {
    case "market":
      return "/marches";
    case "strategies":
      return "/strategies";
    case "bookmarks":
      return "/favoris";
    case "about":
      return "/a-propos";
    case "privacy":
      return "/confidentialite";
    case "legal":
      return "/mentions-legales";
    case "article":
      return `/dossier/${encodeURIComponent(dossierSlug || "analyse")}`;
    default:
      return "/";
  }
}

function parseRouteFromPathname(pathname: string): {
  view: AppView;
  dossierSlug: string | null;
} {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean.startsWith("/dossier/")) {
    const slug = decodeURIComponent(clean.slice("/dossier/".length)).trim();
    return { view: "article", dossierSlug: slug || null };
  }
  if (clean === "/marches") return { view: "market", dossierSlug: null };
  if (clean === "/strategies") return { view: "strategies", dossierSlug: null };
  if (clean === "/favoris") return { view: "bookmarks", dossierSlug: null };
  if (clean === "/a-propos") return { view: "about", dossierSlug: null };
  if (clean === "/confidentialite") return { view: "privacy", dossierSlug: null };
  if (clean === "/mentions-legales") return { view: "legal", dossierSlug: null };
  return { view: "home", dossierSlug: null };
}

function saveDossierToSession(slug: string, dossier: EditorialDossier): void {
  try {
    window.sessionStorage.setItem(
      `${DOSSIER_STORAGE_PREFIX}${slug}`,
      JSON.stringify(dossier)
    );
  } catch {
    // Ignore storage quota errors
  }
}

function loadDossierFromSession(slug: string): EditorialDossier | null {
  try {
    const raw = window.sessionStorage.getItem(`${DOSSIER_STORAGE_PREFIX}${slug}`);
    if (!raw) return null;
    return JSON.parse(raw) as EditorialDossier;
  } catch {
    return null;
  }
}

export function App() {
  const initialRoute = parseRouteFromPathname(window.location.pathname);

  const [view, setView] = useState<AppView>(initialRoute.view);
  const [activeDossierSlug, setActiveDossierSlug] = useState<string | null>(
    initialRoute.dossierSlug
  );
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authContextMsg, setAuthContextMsg] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // User workspace data synced with Firestore
  const [preferredLevel, setPreferredLevel] =
    useState<StrategyLevel>("debutant");
  const [watchlist, setWatchlist] = useState<WatchlistItemRecord[]>([]);
  const [savedArticles, setSavedArticles] = useState<SavedArticleRecord[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryRecord[]>([]);

  // Market news state
  const [activeQuery, setActiveQuery] = useState("");
  const [newsData, setNewsData] = useState<MarketNewsResponse | null>(null);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsRefreshing, setNewsRefreshing] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);

  // Editorial dossier state
  const [activeNewsItem, setActiveNewsItem] = useState<MarketNewsItem | null>(
    null
  );
  const [dossier, setDossier] = useState<EditorialDossier | null>(() =>
    initialRoute.dossierSlug
      ? loadDossierFromSession(initialRoute.dossierSlug)
      : null
  );
  const [dossierLoading, setDossierLoading] = useState(false);
  const [dossierError, setDossierError] = useState<string | null>(null);

  const searchReqIdRef = useRef(0);
  const dossierReqIdRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);
  const lastFetchedMsRef = useRef<number>(0);
  const isFetchingNewsRef = useRef<boolean>(false);
  const returnViewRef = useRef<AppView>("market");
  const pushedInAppDossierRef = useRef<boolean>(false);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  const syncRoute = useCallback(
    (nextView: AppView, dossierSlug?: string, replace = false) => {
      const targetPath = getPathForView(nextView, dossierSlug);
      if (window.location.pathname !== targetPath) {
        if (replace) {
          window.history.replaceState(
            { view: nextView, dossierSlug: dossierSlug ?? null },
            "",
            targetPath
          );
        } else {
          window.history.pushState(
            { view: nextView, dossierSlug: dossierSlug ?? null },
            "",
            targetPath
          );
        }
      }
      setView(nextView);
      setActiveDossierSlug(nextView === "article" ? dossierSlug ?? null : null);
    },
    []
  );

  // Sync browser Back / Forward navigation natively
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRouteFromPathname(window.location.pathname);
      setView(parsed.view);
      setActiveDossierSlug(parsed.dossierSlug);
      if (parsed.view === "article" && parsed.dossierSlug) {
        const cached = loadDossierFromSession(parsed.dossierSlug);
        if (cached) {
          setDossier(cached);
          setDossierError(null);
          setDossierLoading(false);
        }
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // If user directly reloaded /dossier/<slug> for a saved Firestore dossier, restore once loaded
  useEffect(() => {
    if (view !== "article" || dossier || !activeDossierSlug) return;
    const match = savedArticles.find(
      (record) =>
        slugifyDossierId(record.dossier.id || record.dossier.headline) ===
          activeDossierSlug || record.articleId === activeDossierSlug
    );
    if (match) {
      setDossier(match.dossier);
      setDossierError(null);
      setDossierLoading(false);
      saveDossierToSession(activeDossierSlug, match.dossier);
    }
  }, [view, dossier, activeDossierSlug, savedArticles]);

  // Auth listener + Firestore live subscriptions
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;

    let unsubWatchlist: (() => void) | null = null;
    let unsubArticles: (() => void) | null = null;
    let unsubHistory: (() => void) | null = null;

    const cleanupSubs = () => {
      unsubWatchlist?.();
      unsubArticles?.();
      unsubHistory?.();
      unsubWatchlist = null;
      unsubArticles = null;
      unsubHistory = null;
    };

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      cleanupSubs();
      setUser(nextUser);

      if (!nextUser) {
        setWatchlist([]);
        setSavedArticles([]);
        setSearchHistory([]);
        return;
      }

      if (nextUser.emailVerified) {
        try {
          const profile = await ensureUserProfile(nextUser);
          if (profile?.preferredLevel) {
            setPreferredLevel(profile.preferredLevel);
          }
        } catch {
          // Handled safely without crashing UI
        }
      }

      unsubWatchlist = subscribeWatchlist(nextUser.uid, setWatchlist);
      unsubArticles = subscribeSavedArticles(nextUser.uid, setSavedArticles);
      unsubHistory = subscribeSearchHistory(nextUser.uid, setSearchHistory);
    });

    return () => {
      unsubAuth();
      cleanupSubs();
    };
  }, []);

  const handleRefreshAuthUser = useCallback(async () => {
    if (!auth?.currentUser) return;
    await auth.currentUser.reload();
    const refreshed = auth.currentUser;
    setUser(refreshed ? ({ ...refreshed } as User) : null);
    if (refreshed?.emailVerified) {
      try {
        await ensureUserProfile(refreshed);
        showToast("Adresse e-mail vérifiée. Sauvegarde cloud activée.");
      } catch {
        // Ignore
      }
    } else {
      showToast("E-mail non encore vérifié. Cliquez d'abord sur le lien reçu.");
    }
  }, [showToast]);

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      syncRoute("home", undefined, true);
      showToast("Vous êtes déconnecté.");
    } catch {
      showToast("Impossible de finaliser la déconnexion.");
    }
  };

  const handleNavigate = useCallback(
    (nextView: AppView) => {
      pushedInAppDossierRef.current = false;
      syncRoute(nextView);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [syncRoute]
  );

  const handleSearchMarket = useCallback(
    async (
      queryStr: string,
      category?: MarketCategory,
      forceRefresh = false,
      silentRefresh = false
    ) => {
      const cleanQuery = queryStr.trim();
      if (cleanQuery.length < 2) return;

      const reqId = ++searchReqIdRef.current;
      isFetchingNewsRef.current = true;

      if (silentRefresh) {
        setNewsRefreshing(true);
      } else {
        setActiveQuery(cleanQuery);
        syncRoute("market");
        setNewsLoading(true);
        setNewsError(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      try {
        const result = await searchMarketNewsApi({
          query: cleanQuery,
          category,
          forceRefresh,
        });
        if (searchReqIdRef.current !== reqId) return;
        setNewsData(result);
        lastFetchedMsRef.current = Date.now();

        if (!silentRefresh && auth?.currentUser?.emailVerified) {
          void recordMarketSearch(auth.currentUser, {
            query: cleanQuery,
            symbol: result.market.symbol,
            name: result.market.name,
            category: result.market.category,
          });
        }
      } catch (err) {
        if (searchReqIdRef.current !== reqId) return;
        if (!silentRefresh) {
          setNewsError(
            err instanceof Error
              ? err.message
              : "Impossible de charger les actualités pour ce marché."
          );
        }
      } finally {
        if (searchReqIdRef.current === reqId) {
          isFetchingNewsRef.current = false;
          setNewsLoading(false);
          setNewsRefreshing(false);
        }
      }
    },
    [syncRoute]
  );

  // Silent automatic refresh every 1 hour while viewing a market (and on tab return after >= 1h)
  useEffect(() => {
    if (view !== "market" || !newsData) return;

    const currentQuery = newsData.market.query || activeQuery;
    const currentCategory = newsData.market.category;

    const triggerSilentHourlyRefresh = () => {
      if (
        document.visibilityState !== "visible" ||
        isFetchingNewsRef.current
      ) {
        return;
      }
      void handleSearchMarket(currentQuery, currentCategory, true, true);
    };

    const intervalId = window.setInterval(
      triggerSilentHourlyRefresh,
      ONE_HOUR_MS
    );

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastFetchedMsRef.current >= ONE_HOUR_MS
      ) {
        triggerSilentHourlyRefresh();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [view, newsData, activeQuery, handleSearchMarket]);

  const handleSelectNews = useCallback(
    async (newsItem: MarketNewsItem) => {
      if (!newsData) return;
      const reqId = ++dossierReqIdRef.current;
      const slug = slugifyDossierId(
        `${newsData.market.symbol}-${newsItem.id || newsItem.title}`
      );

      returnViewRef.current = "market";
      pushedInAppDossierRef.current = true;
      setActiveNewsItem(newsItem);
      setDossier(null);
      setDossierError(null);
      setDossierLoading(true);
      syncRoute("article", slug);
      window.scrollTo({ top: 0, behavior: "auto" });

      try {
        const result = await generateArticleDossierApi({
          market: newsData.market,
          newsItem,
        });
        if (dossierReqIdRef.current !== reqId) return;
        const resolvedSlug = slugifyDossierId(
          `${result.marketSymbol}-${result.id || result.headline}`
        );
        saveDossierToSession(slug, result);
        saveDossierToSession(resolvedSlug, result);
        setDossier(result);
        syncRoute("article", resolvedSlug, true);
      } catch (err) {
        if (dossierReqIdRef.current !== reqId) return;
        setDossierError(
          err instanceof Error
            ? err.message
            : "Erreur lors de la rédaction du dossier éditorial."
        );
      } finally {
        if (dossierReqIdRef.current === reqId) {
          setDossierLoading(false);
        }
      }
    },
    [newsData, syncRoute]
  );

  const handleOpenSavedDossier = useCallback(
    (savedDossier: EditorialDossier) => {
      const slug = slugifyDossierId(
        `${savedDossier.marketSymbol}-${savedDossier.id || savedDossier.headline}`
      );
      returnViewRef.current = "bookmarks";
      pushedInAppDossierRef.current = true;
      saveDossierToSession(slug, savedDossier);
      setActiveNewsItem(null);
      setDossier(savedDossier);
      setDossierError(null);
      setDossierLoading(false);
      syncRoute("article", slug);
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    [syncRoute]
  );

  const handleExitDossier = useCallback(() => {
    if (pushedInAppDossierRef.current && window.history.length > 1) {
      pushedInAppDossierRef.current = false;
      window.history.back();
      return;
    }
    const fallbackView: AppView = newsData
      ? returnViewRef.current
      : returnViewRef.current === "bookmarks"
        ? "bookmarks"
        : "home";
    syncRoute(fallbackView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [newsData, syncRoute]);

  const handleToggleWatchlist = async (market: {
    symbol: string;
    name: string;
    category: MarketCategory;
    query: string;
  }) => {
    const currentUser = auth?.currentUser;
    if (!currentUser) {
      setAuthContextMsg(
        `Connectez-vous avec Google ou par e-mail pour suivre ${market.name} (${market.symbol}) dans votre watchlist.`
      );
      setAuthModalOpen(true);
      return;
    }

    const exists = watchlist.some(
      (w) => w.id === getWatchlistDocId(market.symbol)
    );
    try {
      await toggleWatchlistMarket(currentUser, market, exists);
      showToast(
        exists
          ? `${market.symbol} retiré de vos favoris.`
          : `${market.symbol} ajouté à votre watchlist.`
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Impossible de mettre à jour votre watchlist."
      );
    }
  };

  const handleToggleSaveDossier = async (target: EditorialDossier) => {
    const currentUser = auth?.currentUser;
    if (!currentUser) {
      setAuthContextMsg(
        "Connectez-vous avec Google ou par e-mail pour sauvegarder ce dossier éditorial et ses stratégies."
      );
      setAuthModalOpen(true);
      return;
    }

    const exists = savedArticles.some(
      (s) => s.id === getSavedArticleDocId(target.id || target.headline)
    );
    try {
      await toggleSavedDossier(currentUser, target, exists);
      showToast(
        exists
          ? "Dossier retiré de vos favoris."
          : "Dossier éditorial sauvegardé dans votre espace."
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Impossible de sauvegarder ce dossier."
      );
    }
  };

  const handleLevelChange = async (level: StrategyLevel) => {
    setPreferredLevel(level);
    if (auth?.currentUser?.emailVerified) {
      try {
        await updateUserPreferredLevel(auth.currentUser, level);
      } catch {
        // Keep local preference active even if cloud sync fails
      }
    }
  };

  // Support Schema.org SearchAction & direct deep links (/marches?q=XAU/USD)
  const initialQueryHandledRef = useRef(false);
  useEffect(() => {
    if (initialQueryHandledRef.current) return;
    initialQueryHandledRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q")?.trim();
    if (q && q.length >= 2) {
      void handleSearchMarket(q, undefined, false);
    }
  }, [handleSearchMarket]);

  // Dynamic per-route SEO metadata (title, description, canonical, OpenGraph)
  useEffect(() => {
    const defaultTitle =
      "Eradiz — Actualités Bourse, Or, Forex, Crypto & Trading";
    const defaultDesc =
      "Eradiz (eradiz.site) : actualités en direct sur l'Or (XAU/USD), Forex, Crypto et Indices, graphiques TradingView et stratégies de trading par niveau.";

    let title = defaultTitle;
    let description = defaultDesc;

    if (view === "market") {
      if (newsData?.market) {
        title = `${newsData.market.name} (${newsData.market.symbol}) — Cours, Actualités & Analyse | Eradiz`;
        description =
          newsData.market.macroSummary?.slice(0, 155) ||
          `Actualités en direct, graphique TradingView et analyse technique sur ${newsData.market.name} (${newsData.market.symbol}) sur Eradiz.`;
      } else {
        title = "Marchés en Direct (Or, Forex, Crypto, Indices, Actions) — Eradiz";
        description =
          "Explorez 48 marchés financiers en temps réel sur Eradiz (eradiz.site) : Or XAU/USD, Forex, Cryptos, Indices et Actions avec graphiques TradingView.";
      }
    } else if (view === "article" && dossier) {
      title = `${dossier.headline.slice(0, 56)} — Eradiz`;
      description = dossier.standfirst?.slice(0, 158) || defaultDesc;
    } else if (view === "strategies") {
      title = "Stratégies de Trading par Niveau (Débutant à Pro) — Eradiz";
      description =
        "Apprenez les plans d'exécution, niveaux S1/S2/R1/R2 et règles de gestion du risque sur Eradiz (eradiz.site).";
    } else if (view === "about") {
      title = "À propos d'Eradiz (eradiz.site) — Mission & Méthodologie";
      description =
        "Découvrez Eradiz (eradiz.site), plateforme indépendante d'actualités financières, d'analyse technique TradingView et d'éducation au trading.";
    } else if (view === "privacy") {
      title = "Politique de confidentialité & Cookies — Eradiz";
      description =
        "Consultez la politique de confidentialité, la gestion des données et la transparence publicitaire d'Eradiz (eradiz.site).";
    } else if (view === "legal") {
      title = "Mentions légales & Avertissement sur les risques — Eradiz";
      description =
        "Mentions légales, conditions d'utilisation et avertissement sur les risques des marchés financiers sur Eradiz (eradiz.site).";
    }

    document.title = title;

    const setMeta = (attr: "name" | "property", key: string, value: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
    };

    const canonicalOrigin =
      window.location.hostname === "eradiz.site" ||
      window.location.hostname === "www.eradiz.site"
        ? "https://eradiz.site"
        : window.location.origin;
    const normalizedPath =
      window.location.pathname.length > 1
        ? window.location.pathname.replace(/\/+$/, "")
        : "/";
    const canonicalUrl = `${canonicalOrigin}${normalizedPath}`;

    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);

    let canonicalEl = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", canonicalUrl);
  }, [view, newsData, dossier]);

  const isDedicatedDossierPage = view === "article";

  return (
    <div className="min-h-screen flex flex-col bg-[#05070B] text-white">
      {!isDedicatedDossierPage && (
        <Navbar
          currentView={view}
          onNavigate={handleNavigate}
          user={user}
          onOpenAuth={() => {
            setAuthContextMsg(null);
            setAuthModalOpen(true);
          }}
          onSignOut={handleSignOut}
          hasActiveMarket={Boolean(newsData)}
        />
      )}

      <main className="flex-1">
        {view === "home" && (
          <HomePage
            onSelectMarket={(q, cat) => void handleSearchMarket(q, cat, false)}
            onNavigate={handleNavigate}
            watchlist={watchlist}
            onToggleWatchlist={(m) => void handleToggleWatchlist(m)}
            isSearching={newsLoading}
          />
        )}

        {view === "market" && (
          <MarketNewsView
            queryText={activeQuery}
            newsData={newsData}
            loading={newsLoading}
            refreshing={newsRefreshing}
            error={newsError}
            onSearch={(q, cat, force, silent) =>
              void handleSearchMarket(q, cat, force, silent)
            }
            onSelectNews={(item) => void handleSelectNews(item)}
            watchlist={watchlist}
            onToggleWatchlist={(m) => void handleToggleWatchlist(m)}
          />
        )}

        {view === "article" && (
          <ArticleDossierView
            dossier={dossier}
            pendingNews={activeNewsItem}
            marketLabel={newsData?.market.symbol || newsData?.market.name || activeQuery}
            loading={dossierLoading}
            error={dossierError}
            preferredLevel={preferredLevel}
            onLevelChange={(lvl) => void handleLevelChange(lvl)}
            onBack={handleExitDossier}
            onGoHome={() => handleNavigate("home")}
            onRetry={() => {
              if (activeNewsItem) {
                void handleSelectNews(activeNewsItem);
              }
            }}
            savedArticles={savedArticles}
            onToggleSave={(d) => void handleToggleSaveDossier(d)}
          />
        )}

        {view === "strategies" && (
          <StrategiesGuideView
            preferredLevel={preferredLevel}
            onSelectMarket={(q) => void handleSearchMarket(q, undefined, false)}
          />
        )}

        {view === "bookmarks" && (
          <BookmarksView
            user={user}
            preferredLevel={preferredLevel}
            onChangePreferredLevel={(lvl) => void handleLevelChange(lvl)}
            watchlist={watchlist}
            savedArticles={savedArticles}
            searchHistory={searchHistory}
            onOpenAuth={() => {
              setAuthContextMsg(null);
              setAuthModalOpen(true);
            }}
            onSelectMarket={(q, cat) => void handleSearchMarket(q, cat, false)}
            onRemoveWatchlist={(item) =>
              void handleToggleWatchlist({
                symbol: item.symbol,
                name: item.name,
                category: item.category,
                query: item.query,
              })
            }
            onOpenSavedDossier={handleOpenSavedDossier}
            onDeleteSavedDossier={(record) =>
              void handleToggleSaveDossier(record.dossier)
            }
            onRefreshAuthUser={handleRefreshAuthUser}
          />
        )}

        {(view === "about" || view === "privacy" || view === "legal") && (
          <LegalPagesView page={view} onNavigate={handleNavigate} />
        )}
      </main>

      {!isDedicatedDossierPage && <Footer onNavigate={handleNavigate} />}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        contextMessage={authContextMsg}
      />

      {/* Non-intrusive Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#111827] border border-[#2563EB]/60 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-2xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
