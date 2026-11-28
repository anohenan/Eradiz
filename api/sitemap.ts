import type { IncomingMessage, ServerResponse } from "node:http";

type VercelRequest = IncomingMessage & {
  headers: Record<string, string | string[] | undefined>;
};

type VercelResponse = ServerResponse & {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelResponse;
  send: (body: string) => void;
};

function resolveBaseUrl(req: VercelRequest): string {
  const configured = process.env.APP_URL?.replace(/\/+$/, "");
  if (configured) return configured;

  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercelUrl) {
    return vercelUrl.startsWith("http")
      ? vercelUrl.replace(/\/+$/, "")
      : `https://${vercelUrl.replace(/\/+$/, "")}`;
  }

  const hostHeader = req.headers["x-forwarded-host"] || req.headers.host;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  const protoHeader = req.headers["x-forwarded-proto"];
  const proto = Array.isArray(protoHeader)
    ? protoHeader[0]
    : protoHeader || "https";

  return `${proto}://${host || "localhost:3000"}`;
}

export default function handler(req: VercelRequest, res: VercelResponse): void {
  const baseUrl = resolveBaseUrl(req);
  const today = new Date().toISOString().split("T")[0];
  const routes = [
    { path: "/", changefreq: "daily", priority: "1.0" },
    { path: "/marches", changefreq: "hourly", priority: "0.9" },
    { path: "/strategies", changefreq: "weekly", priority: "0.8" },
    { path: "/a-propos", changefreq: "monthly", priority: "0.6" },
    { path: "/confidentialite", changefreq: "monthly", priority: "0.5" },
    { path: "/mentions-legales", changefreq: "monthly", priority: "0.5" },
  ];

  const urlsXml = routes
    .map(
      (r) => `  <url>
    <loc>${baseUrl}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join("\n");

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.status(200).send(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`
  );
}
