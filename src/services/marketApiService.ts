import type {
  EditorialDossier,
  MarketCategory,
  MarketNewsItem,
  MarketNewsResponse,
  MarketOverview,
} from "../types/market";

async function postJson<T>(
  endpoint: string,
  payload: Record<string, unknown>,
  timeoutMs = 30000
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;

    if (!response.ok) {
      const msg =
        typeof data.error === "string" && data.error.trim()
          ? data.error.trim()
          : `Erreur serveur (${response.status}). Veuillez réessayer.`;
      throw new Error(msg);
    }

    return data as unknown as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(
        "La requête a pris trop de temps sur votre connexion. Cliquez sur Réessayer."
      );
    }
    throw error;
  } finally {
    window.clearTimeout(timer);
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
