import type { IncomingMessage, ServerResponse } from "http";
import { generateEditorialDossier } from "../../server/marketEngine.js";

interface VercelRequest extends IncomingMessage {
  method?: string;
  body?: Record<string, unknown>;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store, max-age=0");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Méthode non autorisée." });
    return;
  }

  try {
    let body: Record<string, unknown> = {};
    if (typeof req.body === "string") {
      body = (JSON.parse(req.body || "{}") as Record<string, unknown>) ?? {};
    } else if (req.body && typeof req.body === "object") {
      body = req.body;
    }

    const dossier = await generateEditorialDossier({
      marketSymbol: typeof body.marketSymbol === "string" ? body.marketSymbol : "",
      marketName: typeof body.marketName === "string" ? body.marketName : "",
      marketCategory:
        typeof body.marketCategory === "string" ? body.marketCategory : undefined,
      newsId: typeof body.newsId === "string" ? body.newsId : undefined,
      newsTitle: typeof body.newsTitle === "string" ? body.newsTitle : "",
      newsSummary: typeof body.newsSummary === "string" ? body.newsSummary : "",
      sourceName: typeof body.sourceName === "string" ? body.sourceName : undefined,
      sourceUrl: typeof body.sourceUrl === "string" ? body.sourceUrl : undefined,
      indicativePrice:
        typeof body.indicativePrice === "string" ? body.indicativePrice : undefined,
      bias: typeof body.bias === "string" ? body.bias : undefined,
    });
    res.status(200).json(dossier);
  } catch (error) {
    const status =
      typeof (error as { status?: unknown })?.status === "number"
        ? (error as { status: number }).status
        : 500;
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de la rédaction du dossier éditorial.";
    res.status(status).json({ error: message });
  }
}
