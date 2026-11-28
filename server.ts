import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import {
  fetchMarketNews,
  generateEditorialDossier,
} from "./server/marketEngine.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "Eradiz Markets Intelligence",
      timestamp: new Date().toISOString(),
    });
  });

  app.post("/api/markets/news", async (req, res) => {
    try {
      const { query, category, forceRefresh } = (req.body ?? {}) as {
        query?: string;
        category?: string;
        forceRefresh?: boolean;
      };
      const result = await fetchMarketNews({
        query: typeof query === "string" ? query : "",
        category: typeof category === "string" ? category : undefined,
        forceRefresh: Boolean(forceRefresh),
      });
      res.json(result);
    } catch (error) {
      const status =
        typeof (error as { status?: unknown })?.status === "number"
          ? (error as { status: number }).status
          : 500;
      const message =
        error instanceof Error
          ? error.message
          : "Erreur lors de la recherche d'actualités de marché.";
      console.error("[/api/markets/news] Error:", error);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/markets/article", async (req, res) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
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
      res.json(dossier);
    } catch (error) {
      const status =
        typeof (error as { status?: unknown })?.status === "number"
          ? (error as { status: number }).status
          : 500;
      const message =
        error instanceof Error
          ? error.message
          : "Erreur lors de la rédaction du dossier éditorial.";
      console.error("[/api/markets/article] Error:", error);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Eradiz Markets server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
