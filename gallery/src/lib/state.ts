import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { EffectMeta, PropSpec } from "../../../meta/schema";
import { STYLE_PRESETS, type StylePreset } from "../../../core/tokens";
import type { Values } from "../preview/bindings";
import { CATEGORIES, EFFECTS } from "../../../meta/effects";
import { debounced, track } from "./track";

/** One event per prop once the visitor settles on a value, not one per slider tick. */
const changeTimers = new Map<string, (slug: string, prop: string, value: unknown) => void>();
function trackChange(slug: string, prop: string, value: unknown): void {
  const id = slug + ":" + prop;
  let fn = changeTimers.get(id);
  if (!fn) {
    fn = debounced((s: string, p: string, v: unknown) => {
      const shown = typeof v === "object" ? JSON.stringify(v) ?? "" : String(v);
      track("customize_change", { slug: s, prop: p, value: shown.slice(0, 120) });
    }, 1200);
    changeTimers.set(id, fn);
  }
  fn(slug, prop, value);
}

/** Reading order used by the sidebar, j/k and prev/next (grouped by category). */
export const ORDER = CATEGORIES.flatMap((c) => EFFECTS.filter((m) => m.category === c.id));

/* ------------------------------------------------------------------ routing */
export type Route =
  | { page: "home" }
  | { page: "category"; id: string }
  | { page: "effect"; slug: string; state?: string }
  | { page: "all" }
  | { page: "elements" }
  | { page: "element"; slug: string };

/**
 * Routes are real paths so every page has its own HTML file (see scripts/prerender.ts):
 *   /                 home
 *   /effects          all effects
 *   /effects/<slug>   one effect, customize state in ?s=
 *   /category/<id>    one family
 *   /elements         Remotion Elements index
 *   /elements/<slug>  one Remotion Element
 */
export function parsePath(pathname: string, search = ""): Route {
  const parts = pathname.replace(/\.html$/, "").split("/").filter(Boolean);
  const q = new URLSearchParams(search);
  if (parts[0] === "effects" && parts[1]) return { page: "effect", slug: parts[1], state: q.get("s") ?? undefined };
  if (parts[0] === "category" && parts[1]) return { page: "category", id: parts[1] };
  if (parts[0] === "effects") return { page: "all" };
  if (parts[0] === "elements" && parts[1]) return { page: "element", slug: parts[1] };
  if (parts[0] === "elements") return { page: "elements" };
  return { page: "home" };
}

/** Paths the app routes itself; anything else (manifests, files) is a normal link. */
export const isAppPath = (pathname: string) => pathname === "/" || /^\/(effects|category|elements)(\/[^/.]+)?\/?$/.test(pathname);

/**
 * Old share links used hash routes: /#/effects/<slug>?s=<state>. Hashes never reach
 * the server, so rewrite them to the path form in place before the app renders.
 */
export function upgradeLegacyHash(): void {
  const h = location.hash;
  if (!h.startsWith("#/")) return;
  const [path, query = ""] = h.slice(1).split("?");
  const clean = "/" + path.split("/").filter(Boolean).join("/");
  history.replaceState(null, "", clean + (query ? "?" + query : ""));
}

const NAV = "fx:navigate";

export function useRoute(): Route {
  const read = () => parsePath(location.pathname, location.search);
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener("popstate", on);
    window.addEventListener(NAV, on);
    return () => {
      window.removeEventListener("popstate", on);
      window.removeEventListener(NAV, on);
    };
  }, []);
  return route;
}

/** Client-side navigation to an app path ("/effects/iris"). */
export const go = (to: string) => {
  if (location.pathname + location.search === to) return;
  history.pushState(null, "", to);
  window.dispatchEvent(new Event(NAV));
};

/* ------------------------------------------------------------ site theme */
export type SiteTheme = "light" | "dark";
export function useSiteTheme(): [SiteTheme, (t: SiteTheme) => void] {
  const [t, setT] = useState<SiteTheme>(() => {
    const saved = localStorage.getItem("fx-site-theme");
    if (saved === "light" || saved === "dark") return saved;
    return "dark";
  });
  useEffect(() => {
    document.documentElement.dataset.theme = t;
    localStorage.setItem("fx-site-theme", t);
  }, [t]);
  return [t, setT];
}

/* ------------------------------------------------------- customize values */
export const presetValues = (p: StylePreset): Values => ({
  palette: p.palette,
  theme: p.theme,
  fontFamily: p.fontFamily,
  grain: p.grain,
  speed: p.speed,
  delay: p.delay,
  accent: p.accent ?? "",
});

export function defaultsFor(meta: EffectMeta, theme: "light" | "dark"): Values {
  const v: Values = {
    ...presetValues(STYLE_PRESETS[0]),
    theme,
    background: "canvas",
    grid: true,
    scale: 1,
  };
  for (const [k, spec] of Object.entries(meta.props)) {
    if (spec.control === false || spec.kind === "node" || spec.kind === "json") continue;
    if (spec.default !== undefined) v[k] = spec.default;
  }
  return v;
}

/** Compact, URL-safe encoding of the values that differ from defaults. */
export function encodeState(values: Values, defaults: Values): string {
  const diff: Values = {};
  for (const [k, v] of Object.entries(values)) if (JSON.stringify(v) !== JSON.stringify(defaults[k])) diff[k] = v;
  if (!Object.keys(diff).length) return "";
  return btoa(unescape(encodeURIComponent(JSON.stringify(diff)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeState(s: string | undefined): Values {
  if (!s) return {};
  try {
    const json = decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
    const v = JSON.parse(json);
    return v && typeof v === "object" ? (v as Values) : {};
  } catch {
    return {};
  }
}

/** Customize state with undo/redo. Writes the share state to the URL. */
export function useCustomize(meta: EffectMeta, siteTheme: "light" | "dark", initial?: string) {
  const defaults = useMemo(() => defaultsFor(meta, siteTheme), [meta, siteTheme]);
  const [values, setValues] = useState<Values>(() => ({ ...defaults, ...decodeState(initial) }));
  const past = useRef<Values[]>([]);
  const future = useRef<Values[]>([]);
  const currentValues = useRef(values);
  currentValues.current=values;
  const gesture=useRef<Values|null>(null);
  const beginGesture=()=>{gesture.current=currentValues.current;};
  const updateGesture=(key:string,value:unknown)=>{
    const next={...currentValues.current,[key]:value};
    currentValues.current=next;setValues(next);
  };
  const endGesture=()=>{
    const before=gesture.current;gesture.current=null;
    if(before)for(const k of Object.keys(currentValues.current))if(before[k]!==currentValues.current[k])trackChange(meta.slug,k,currentValues.current[k]);
    if(before&&JSON.stringify(before)!==JSON.stringify(currentValues.current)){
      past.current.push(before);if(past.current.length>100)past.current.shift();future.current=[];bump(x=>x+1);
    }
  };
  const [, bump] = useState(0);

  // Reset when the effect changes.
  const slugRef = useRef(meta.slug);
  useEffect(() => {
    if (slugRef.current !== meta.slug) {
      slugRef.current = meta.slug;
      past.current = [];
      future.current = [];
      setValues({ ...defaults, ...decodeState(initial) });
    }
  }, [meta.slug, defaults, initial]);

  // Follow the site theme unless the user picked one for the effect.
  const userTheme = useRef(false);
  useEffect(() => {
    if (!userTheme.current) setValues((v) => ({ ...v, theme: siteTheme }));
  }, [siteTheme]);

  const commit = useCallback((next: Values | ((v: Values) => Values)) => {
    setValues((prev) => {
      const n = typeof next === "function" ? next(prev) : next;
      past.current.push(prev);
      if (past.current.length > 100) past.current.shift();
      future.current = [];
      return n;
    });
    bump((x) => x + 1);
  }, []);

  const set = useCallback(
    (key: string, value: unknown) => {
      if (key === "theme") userTheme.current = true;
      trackChange(meta.slug, key, value);
      commit((v) => ({ ...v, [key]: value }));
    },
    [commit, meta.slug],
  );

  const undo = useCallback(() => {
    const prev = past.current.pop();
    if (!prev) return;
    setValues((cur) => {
      future.current.push(cur);
      return prev;
    });
    bump((x) => x + 1);
  }, []);
  const redo = useCallback(() => {
    const next = future.current.pop();
    if (!next) return;
    setValues((cur) => {
      past.current.push(cur);
      return next;
    });
    bump((x) => x + 1);
  }, []);
  const reset = useCallback(() => {
    userTheme.current = false;
    track("customize_reset", { slug: meta.slug });
    commit({ ...defaults });
  }, [commit, defaults, meta.slug]);
  const apply = useCallback(
    (patch: Values) => {
      track("preset_apply", { slug: meta.slug, keys: Object.keys(patch).join(",").slice(0, 200) });
      commit((v) => ({ ...v, ...patch }));
    },
    [commit, meta.slug],
  );

  useEffect(() => {
    const s = encodeState(values, defaults);
    const target = `/effects/${meta.slug}${s ? "?s=" + s : ""}`;
    if (location.pathname !== `/effects/${meta.slug}`) return; // navigated away; don't rewrite another page's URL
    if (location.pathname + location.search !== target) history.replaceState(null, "", target);
  }, [values, defaults, meta.slug]);

  return {
    values,
    defaults,
    set,
    apply,
    undo,
    redo,
    reset,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
    beginGesture, updateGesture, endGesture,
  };
}

export const isControl = (s: PropSpec) => s.control !== false && s.kind !== "node" && s.kind !== "json";
