import type { IncomingMessage, ServerResponse } from "http";
import { fetchMarketNews } from "../../server/marketEngine.js";

interface VercelRequest extends IncomingMessage {
  method?: string;
  body?: Record<string, unknown>;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Méthode non autorisée." });
    return;
  }

  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const result = await fetchMarketNews({
      query: typeof body.query === "string" ? body.query : "",
      category: typeof body.category === "string" ? body.category : undefined,
      forceRefresh: Boolean(body.forceRefresh),
    });
    res.status(200).json(result);
  } catch (error) {
    const status =
      typeof (error as { status?: unknown })?.status === "number"
        ? (error as { status: number }).status
        : 500;
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de la recherche d'actualités de marché.";
    res.status(status).json({ error: message });
  }
}
