import type {
  EditorialDossier,
  MarketCategory,
  MarketNewsItem,
  MarketNewsResponse,
  MarketOverview,
} from "../types/market";

function isTransientNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return (
    error.name === "TypeError" ||
    msg.includes("failed to fetch") ||
    msg.includes("load failed") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed")
  );
}

async function postJson<T>(
  endpoint: string,
  payload: Record<string, unknown>,
  timeoutMs = 30000,
  retries = 1
): Promise<T> {
  let attempt = 0;

  while (true) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        cache: "no-store",
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => ({}))) as Record<
        string,
        unknown
      >;

      if (!response.ok) {
        if (
          attempt < retries &&
          (response.status === 502 ||
            response.status === 503 ||
            response.status === 504)
        ) {
          attempt++;
          await new Promise((r) => window.setTimeout(r, 700));
          continue;
        }
        const msg =
          typeof data.error === "string" && data.error.trim()
            ? data.error.trim()
            : `Le serveur a répondu avec une erreur temporaire (${response.status}). Cliquez sur Réessayer.`;
        throw new Error(msg);
      }

      return data as unknown as T;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new Error(
          "La requête a pris trop de temps sur votre connexion. Cliquez sur Réessayer."
        );
      }

      if (isTransientNetworkError(error)) {
        if (attempt < retries) {
          attempt++;
          await new Promise((r) => window.setTimeout(r, 700));
          continue;
        }
        throw new Error(
          "Connexion au serveur momentanément interrompue. Vérifiez votre réseau puis cliquez sur Réessayer."
        );
      }

      throw error;
    } finally {
      window.clearTimeout(timer);
    }
  }
}

export async function searchMarketNewsApi(params: {
  query: string;
  category?: MarketCategory;
  forceRefresh?: boolean;
}): Promise<MarketNewsResponse> {
  return postJson<MarketNewsResponse>(
    "/api/markets/news",
    {
      query: params.query.trim(),
      category: params.category,
      forceRefresh: Boolean(params.forceRefresh),
    },
    32000
  );
}

export async function generateArticleDossierApi(params: {
  market: MarketOverview;
  newsItem: MarketNewsItem;
}): Promise<EditorialDossier> {
  return postJson<EditorialDossier>(
    "/api/markets/article",
    {
      marketSymbol: params.market.symbol,
      marketName: params.market.name,
      marketCategory: params.market.category,
      newsId: params.newsItem.id,
      newsTitle: params.newsItem.title,
      newsSummary: params.newsItem.summary,
      sourceName: params.newsItem.sourceName,
      sourceUrl: params.newsItem.sourceUrl,
      indicativePrice: params.market.indicativePrice,
      bias: params.newsItem.impact || params.market.bias,
    },
    38000
  );
}
