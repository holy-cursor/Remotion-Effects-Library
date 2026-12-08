/**
 * Anonymous usage events, sent to PostHog without cookies or stored IDs.
 * Without VITE_POSTHOG_KEY every call is a no-op, so local dev and forks send nothing.
 * What is collected is listed on /privacy. Keep that page in step with this file.
 */
type Props = Record<string, string | number | boolean | null | undefined>;
type Client = { capture: (event: string, props?: Props) => void };

// import.meta.env exists only in the Vite bundle; scripts/prerender.ts loads this file under plain Node.
const ENV = (import.meta.env ?? {}) as Record<string, string | undefined>;
const KEY = ENV.VITE_POSTHOG_KEY;
const HOST = ENV.VITE_POSTHOG_HOST ?? "https://us.i.posthog.com";

let client: Client | null = null;
let queue: [string, Props | undefined][] = [];

export function initTracking(): void {
  if (!KEY || typeof window === "undefined") return;
  // Loaded after first paint so analytics never slows the gallery down.
  const start = () =>
    import("posthog-js").then(({ default: posthog }) => {
      posthog.init(KEY, {
        api_host: HOST,
        cookieless_mode: "always",
        persistence: "memory",
        person_profiles: "never",
        respect_dnt: true,
        autocapture: false,
        capture_pageview: "history_change",
        capture_pageleave: true,
        disable_session_recording: true,
        disable_surveys: true,
        advanced_disable_flags: true,
      });
      client = posthog;
      for (const [e, p] of queue) posthog.capture(e, p);
      queue = [];
    });
  if ("requestIdleCallback" in window) window.requestIdleCallback(() => void start());
  else setTimeout(() => void start(), 1500);
  document.addEventListener("click", outboundClick, { capture: true });
}

export function track(event: string, props?: Props): void {
  if (!KEY) return;
  if (client) client.capture(event, props);
  else if (queue.length < 50) queue.push([event, props]);
}

/** Clicks on links that leave the gallery: GitHub, X, the portfolio, notes. */
function outboundClick(e: MouseEvent): void {
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a) return;
  let url: URL;
  try {
    url = new URL(a.href, location.href);
  } catch {
    return;
  }
  if (url.origin === location.origin) {
    if (/\.(txt|json)$/.test(url.pathname)) track("agent_file_open", { path: url.pathname });
    return;
  }
  track("outbound_click", { host: url.hostname, href: url.href.slice(0, 200), from: location.pathname });
}

/** Search is tracked once the visitor stops typing, not per keystroke. */
export function debounced<A extends unknown[]>(fn: (...a: A) => void, ms: number): (...a: A) => void {
  let t: number | undefined;
  return (...a: A) => {
    window.clearTimeout(t);
    t = window.setTimeout(() => fn(...a), ms);
  };
}
