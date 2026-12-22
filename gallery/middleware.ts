/**
 * Agent access log. Records which AI crawlers, AI assistants fetching for a person,
 * and scripted tools read the gallery and its agent files (llms.txt, components.json).
 * Browsers on normal pages are skipped: the client-side analytics already sees them.
 *
 * Stored per request: path, agent name, kind, user agent (cut to 200 chars), referrer host
 * and country. No IP address, no cookies. Without POSTHOG_KEY nothing is sent.
 */
import { next, waitUntil } from "@vercel/functions";

export const config = {
  matcher: [
    "/",
    "/effects",
    "/effects/:path*",
    "/category/:path*",
    "/elements",
    "/elements/:path*",
    "/privacy",
    "/llms.txt",
    "/llms-components.txt",
    "/components.json",
    "/robots.txt",
    "/sitemap.xml",
  ],
};

type Kind = "ai-crawler" | "ai-live-fetch" | "search-crawler" | "tool" | "browser" | "other-bot";

// Order matters: the first match wins. Names follow each vendor's published user agent token.
const AGENTS: [RegExp, string, Kind][] = [
  [/ChatGPT-User/i, "ChatGPT-User", "ai-live-fetch"],
  [/OAI-SearchBot/i, "OAI-SearchBot", "ai-crawler"],
  [/GPTBot/i, "GPTBot", "ai-crawler"],
  [/Claude-User/i, "Claude-User", "ai-live-fetch"],
  [/Claude-SearchBot/i, "Claude-SearchBot", "ai-crawler"],
  [/ClaudeBot|anthropic-ai/i, "ClaudeBot", "ai-crawler"],
  [/Perplexity-User/i, "Perplexity-User", "ai-live-fetch"],
  [/PerplexityBot/i, "PerplexityBot", "ai-crawler"],
  [/MistralAI-User/i, "MistralAI-User", "ai-live-fetch"],
  [/DuckAssistBot/i, "DuckAssistBot", "ai-live-fetch"],
  [/Google-CloudVertexBot|Gemini/i, "Google-AI", "ai-crawler"],
  [/meta-externalagent|Meta-ExternalFetcher/i, "Meta-AI", "ai-crawler"],
  [/Applebot-Extended/i, "Applebot-Extended", "ai-crawler"],
  [/Amazonbot/i, "Amazonbot", "ai-crawler"],
  [/Bytespider/i, "Bytespider", "ai-crawler"],
  [/CCBot/i, "CCBot", "ai-crawler"],
  [/cohere-ai|cohere-training/i, "Cohere", "ai-crawler"],
  [/YouBot/i, "YouBot", "ai-crawler"],
  [/Googlebot|GoogleOther/i, "Googlebot", "search-crawler"],
  [/bingbot/i, "Bingbot", "search-crawler"],
  [/Applebot/i, "Applebot", "search-crawler"],
  [/DuckDuckBot/i, "DuckDuckBot", "search-crawler"],
  [/curl\//i, "curl", "tool"],
  [/Wget/i, "wget", "tool"],
  [/python-requests|python-httpx|aiohttp|Python-urllib/i, "python", "tool"],
  [/node-fetch|undici|axios|^node$/i, "node", "tool"],
  [/Go-http-client/i, "go", "tool"],
  [/bot|crawler|spider|fetch/i, "other-bot", "other-bot"],
  [/Mozilla\//i, "browser", "browser"],
];

const AGENT_FILE = /\.(txt|json|xml)$/;

function classify(ua: string): [string, Kind] {
  if (!ua) return ["no-user-agent", "tool"];
  for (const [re, name, kind] of AGENTS) if (re.test(ua)) return [name, kind];
  return ["unknown", "tool"];
}

export default function middleware(request: Request): Response {
  const key = process.env.POSTHOG_KEY ?? process.env.VITE_POSTHOG_KEY;
  if (key) {
    const url = new URL(request.url);
    const ua = request.headers.get("user-agent") ?? "";
    const [agent, kind] = classify(ua);
    const isAgentFile = AGENT_FILE.test(url.pathname);
    if (kind !== "browser" || isAgentFile) {
      let refHost: string | null = null;
      try {
        const ref = request.headers.get("referer");
        refHost = ref ? new URL(ref).hostname : null;
      } catch {
        refHost = null;
      }
      const host = process.env.POSTHOG_HOST ?? "https://us.i.posthog.com";
      waitUntil(
        fetch(`${host}/i/v0/e/`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            api_key: key,
            event: "agent_fetch",
            distinct_id: `agent:${agent}`,
            properties: {
              path: url.pathname,
              query: url.search.slice(0, 200) || null,
              agent,
              kind,
              agent_file: isAgentFile,
              ua: ua.slice(0, 200),
              referrer_host: refHost,
              country: request.headers.get("x-vercel-ip-country"),
              $process_person_profile: false,
            },
          }),
        }).catch(() => undefined),
      );
    }
  }
  return next();
}
