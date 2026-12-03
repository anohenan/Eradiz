import type { IncomingMessage, ServerResponse } from "node:http";

type VercelRequest = IncomingMessage & {
  method?: string;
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
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(200).send(
    [
      "# Eradiz — Search Engine & AI Discovery Rules",
      "User-agent: *",
      "Allow: /",
      "Disallow: /api/",
      "",
      "# Explicitly welcome major Search & AI Overview crawlers",
      "User-agent: Googlebot",
      "Allow: /",
      "Disallow: /api/",
      "",
      "User-agent: Google-Extended",
      "Allow: /",
      "Disallow: /api/",
      "",
      "User-agent: OAI-SearchBot",
      "Allow: /",
      "Disallow: /api/",
      "",
      "User-agent: GPTBot",
      "Allow: /",
      "Disallow: /api/",
      "",
      "User-agent: PerplexityBot",
      "Allow: /",
      "Disallow: /api/",
      "",
      "User-agent: ClaudeBot",
      "Allow: /",
      "Disallow: /api/",
      "",
      "User-agent: Bingbot",
      "Allow: /",
      "Disallow: /api/",
      "",
      `Sitemap: ${baseUrl}/sitemap.xml`,
      `# AI Summary: ${baseUrl}/llms.txt`,
    ].join("\n")
  );
}
