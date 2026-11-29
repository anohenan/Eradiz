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
  const hostHeader = req.headers["x-forwarded-host"] || req.headers.host;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  if (host && !host.includes("vercel.app") && !host.includes("localhost")) {
    const cleanHost = host.replace(/^www\./i, "");
    const protoHeader = req.headers["x-forwarded-proto"];
    const proto = Array.isArray(protoHeader)
      ? protoHeader[0]
      : protoHeader || "https";
    return `${proto}://${cleanHost}`;
  }

  const configured = process.env.APP_URL?.replace(/\/+$/, "");
  if (
    configured &&
    !configured.includes("localhost") &&
    !configured.includes("vercel.app")
  ) {
    return configured;
  }

  return "https://eradiz.site";
}

export default function handler(req: VercelRequest, res: VercelResponse): void {
  const baseUrl = resolveBaseUrl(req);
  const today = new Date().toISOString().split("T")[0];
  const routes = [
    { path: "/", changefreq: "daily", priority: "1.0" },
    { path: "/marches", changefreq: "hourly", priority: "0.95" },
    { path: "/marches?q=XAU%2FUSD", changefreq: "hourly", priority: "0.9" },
    { path: "/marches?q=EUR%2FUSD", changefreq: "hourly", priority: "0.9" },
    { path: "/marches?q=BTC%2FUSD", changefreq: "hourly", priority: "0.9" },
    { path: "/marches?q=NAS100", changefreq: "hourly", priority: "0.85" },
    { path: "/marches?q=CAC40", changefreq: "hourly", priority: "0.85" },
    { path: "/marches?q=NVDA", changefreq: "hourly", priority: "0.85" },
    { path: "/strategies", changefreq: "weekly", priority: "0.85" },
    { path: "/a-propos", changefreq: "monthly", priority: "0.7" },
    { path: "/confidentialite", changefreq: "monthly", priority: "0.5" },
    { path: "/mentions-legales", changefreq: "monthly", priority: "0.5" },
    { path: "/llms.txt", changefreq: "weekly", priority: "0.6" },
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
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(200).send(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`
  );
}
