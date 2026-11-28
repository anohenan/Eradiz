import type { User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore";
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from "./firebase";
import type {
  EditorialDossier,
  MarketCategory,
  SavedArticleRecord,
  SearchHistoryRecord,
  StrategyLevel,
  UserProfileRecord,
  WatchlistItemRecord,
} from "../types/market";

function sanitizeDocId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 96);
  if (cleaned.length >= 2) return cleaned;
  return `${fallbackPrefix}_${Date.now().toString(36)}`;
}

function truncate(value: string, maxLen: number, fallback = ""): string {
  const trimmed = (value || "").trim();
  if (!trimmed) return fallback;
  return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

function timestampToMs(ts: unknown): number {
  if (ts && typeof ts === "object" && "toMillis" in ts) {
    try {
      return (ts as Timestamp).toMillis();
    } catch {
      return Date.now();
    }
  }
  return Date.now();
}

function resolveProvider(user: User): "google" | "password" {
  const hasGoogle = user.providerData.some(
    (p) => p.providerId === "google.com"
  );
  return hasGoogle ? "google" : "password";
}

export async function ensureUserProfile(
  user: User
): Promise<UserProfileRecord | null> {
  if (!isFirebaseConfigured || !db) return null;
  if (!user.emailVerified) return null;

  const userPath = `users/${user.uid}`;
  const ref = doc(db, "users", user.uid);

  try {
    const snap = await getDoc(ref);
    const displayName = truncate(
      user.displayName || user.email?.split("@")[0] || "Trader Eradiz",
      120,
      "Trader Eradiz"
    );
    const email = truncate(user.email || "trader@eradiz.app", 200, "trader@eradiz.app");

    if (!snap.exists()) {
      const provider = resolveProvider(user);
      const initialLevel: StrategyLevel = "debutant";
      await setDoc(ref, {
        uid: user.uid,
        email,
        displayName,
        provider,
        preferredLevel: initialLevel,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        uid: user.uid,
        email,
        displayName,
        provider,
        preferredLevel: initialLevel,
      };
    }

    const data = snap.data();
    const preferredLevel = (
      data.preferredLevel === "intermediaire" || data.preferredLevel === "avance"
        ? data.preferredLevel
        : "debutant"
    ) as StrategyLevel;

    return {
      uid: user.uid,
      email: typeof data.email === "string" ? data.email : email,
      displayName:
        typeof data.displayName === "string" ? data.displayName : displayName,
      provider: data.provider === "password" ? "password" : "google",
      preferredLevel,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateUserPreferredLevel(
  user: User,
  preferredLevel: StrategyLevel
): Promise<void> {
  if (!isFirebaseConfigured || !db || !user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  try {
    await ensureUserProfile(user);
    await updateDoc(doc(db, "users", user.uid), {
      preferredLevel,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export function subscribeWatchlist(
  uid: string,
  onData: (items: WatchlistItemRecord[]) => void,
  onErr?: (message: string) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) return () => {};
  const path = `users/${uid}/watchlist`;
  const q = query(
    collection(db, "users", uid, "watchlist"),
    where("uid", "==", uid),
    orderBy("createdAt", "desc"),
    limit(30)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: WatchlistItemRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          uid: String(data.uid ?? uid),
          symbol: String(data.symbol ?? ""),
          name: String(data.name ?? ""),
          category: (data.category as MarketCategory) ?? "forex",
          query: String(data.query ?? ""),
          createdAtMs: timestampToMs(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      if (onErr) {
        onErr("Impossible de synchroniser votre watchlist.");
      }
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged by handleFirestoreError
      }
    }
  );
}

export async function toggleWatchlistMarket(
  user: User,
  market: {
    symbol: string;
    name: string;
    category: MarketCategory;
    query: string;
  },
  isCurrentlySaved: boolean
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  if (!user.emailVerified) {
    throw new Error(
      "Veuillez vérifier votre adresse e-mail avant d'enregistrer des marchés en favori."
    );
  }
  const itemId = sanitizeDocId(market.symbol, "mkt");
  const path = `users/${user.uid}/watchlist/${itemId}`;
  const ref = doc(db, "users", user.uid, "watchlist", itemId);

  try {
    await ensureUserProfile(user);
    if (isCurrentlySaved) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        uid: user.uid,
        symbol: truncate(market.symbol, 32, "MKT"),
        name: truncate(market.name, 100, market.symbol),
        category: market.category,
        query: truncate(market.query, 120, market.name),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isCurrentlySaved ? OperationType.DELETE : OperationType.CREATE,
      path
    );
  }
}

export function subscribeSavedArticles(
  uid: string,
  onData: (items: SavedArticleRecord[]) => void,
  onErr?: (message: string) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) return () => {};
  const path = `users/${uid}/savedArticles`;
  const q = query(
    collection(db, "users", uid, "savedArticles"),
    where("uid", "==", uid),
    orderBy("createdAt", "desc"),
    limit(25)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SavedArticleRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          uid: String(data.uid ?? uid),
          articleId: String(data.articleId ?? d.id),
          marketSymbol: String(data.marketSymbol ?? ""),
          marketName: String(data.marketName ?? ""),
          marketCategory: (data.marketCategory as MarketCategory) ?? "forex",
          headline: String(data.headline ?? ""),
          standfirst: String(data.standfirst ?? ""),
          bias: (data.bias as SavedArticleRecord["bias"]) ?? "neutre",
          visualTheme:
            (data.visualTheme as SavedArticleRecord["visualTheme"]) ?? "macro",
          dossier: data.dossier as EditorialDossier,
          createdAtMs: timestampToMs(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      if (onErr) {
        onErr("Impossible de charger vos dossiers sauvegardés.");
      }
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged by handleFirestoreError
      }
    }
  );
}

export async function toggleSavedDossier(
  user: User,
  dossier: EditorialDossier,
  isCurrentlySaved: boolean
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  if (!user.emailVerified) {
    throw new Error(
      "Veuillez vérifier votre adresse e-mail pour sauvegarder vos analyses dans le cloud."
    );
  }
  const articleId = sanitizeDocId(dossier.id || dossier.headline, "art");
  const path = `users/${user.uid}/savedArticles/${articleId}`;
  const ref = doc(db, "users", user.uid, "savedArticles", articleId);

  try {
    await ensureUserProfile(user);
    if (isCurrentlySaved) {
      await deleteDoc(ref);
    } else {
      // Strip undefined keys before Firestore write
      const cleanDossier = JSON.parse(JSON.stringify(dossier)) as Record<
        string,
        unknown
      >;
      await setDoc(ref, {
        uid: user.uid,
        articleId,
        marketSymbol: truncate(dossier.marketSymbol, 32, "MKT"),
        marketName: truncate(dossier.marketName, 100, dossier.marketSymbol),
        marketCategory: dossier.marketCategory,
        headline: truncate(dossier.headline, 240, "Dossier Eradiz"),
        standfirst: truncate(dossier.standfirst, 800, ""),
        bias: dossier.bias,
        visualTheme: dossier.visualTheme,
        dossier: cleanDossier,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isCurrentlySaved ? OperationType.DELETE : OperationType.CREATE,
      path
    );
  }
}

export function subscribeSearchHistory(
  uid: string,
  onData: (items: SearchHistoryRecord[]) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) return () => {};
  const path = `users/${uid}/searchHistory`;
  const q = query(
    collection(db, "users", uid, "searchHistory"),
    where("uid", "==", uid),
    orderBy("createdAt", "desc"),
    limit(12)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SearchHistoryRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          uid: String(data.uid ?? uid),
          query: String(data.query ?? ""),
          symbol: String(data.symbol ?? ""),
          name: String(data.name ?? ""),
          category: (data.category as MarketCategory) ?? "forex",
          createdAtMs: timestampToMs(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged by handleFirestoreError
      }
    }
  );
}

export async function recordMarketSearch(
  user: User,
  item: {
    query: string;
    symbol: string;
    name: string;
    category: MarketCategory;
  }
): Promise<void> {
  if (!isFirebaseConfigured || !db || !user.emailVerified) return;
  const searchId = sanitizeDocId(`${item.symbol}_${Date.now().toString(36)}`, "srch");
  const path = `users/${user.uid}/searchHistory/${searchId}`;

  try {
    await ensureUserProfile(user);
    await setDoc(doc(db, "users", user.uid, "searchHistory", searchId), {
      uid: user.uid,
      query: truncate(item.query, 120, item.symbol),
      symbol: truncate(item.symbol, 32, "MKT"),
      name: truncate(item.name, 100, item.symbol),
      category: item.category,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, path);
    } catch {
      // Non-blocking history logging
    }
  }
}

export function getWatchlistDocId(symbol: string): string {
  return sanitizeDocId(symbol, "mkt");
}

export function getSavedArticleDocId(idOrHeadline: string): string {
  return sanitizeDocId(idOrHeadline, "art");
}
