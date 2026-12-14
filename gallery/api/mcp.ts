/**
 * MCP server for the Remotion Effects Library, so AI coding assistants can search effects,
 * read their props and presets, and fetch the source without scraping the site.
 *
 * Endpoint: POST https://effects.davidade.xyz/mcp (Streamable HTTP, stateless, JSON responses).
 * Data comes from the live catalogue (/components.json) and the GitHub repo, cached per instance.
 *
 * Logged to PostHog (no IP, no cookies): mcp_initialize with the client's name and version,
 * and mcp_tool_call with the tool name and its query or slug. Without POSTHOG_KEY nothing is sent.
 * Self-contained on purpose: no relative imports, so the function bundles the same way everywhere.
 */
import { waitUntil } from "@vercel/functions";

const SITE = process.env.SITE_URL ?? "https://effects.davidade.xyz";
const REPO = "holy-cursor/Remotion-Effects-Library";
const RAW = `https://raw.githubusercontent.com/${REPO}/main`;
const SERVER = { name: "remotion-effects-library", title: "Remotion Effects Library", version: "1.0.0" };
const PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"];

/* ------------------------------------------------------------------ data */
type Prop = { type: string; default?: unknown; description: string; required?: boolean; options?: string[] };
type Preset = { id: string; name: string; description: string; values: Record<string, unknown> };
type Effect = {
  slug: string;
  name: string;
  exportName: string;
  file: string;
  category: string;
  kind: string;
  description: string;
  tags: string[];
  flagship?: boolean;
  requires?: string[];
  presets?: Preset[];
  notes?: string[];
  props: Record<string, Prop>;
  sharedProps: boolean;
};
type Catalog = {
  sharedProps: Record<string, Prop>;
  categories: { id: string; name: string; blurb: string }[];
  effects: Effect[];
};

let catalog: Promise<Catalog> | null = null;
let loadedAt = 0;
function getCatalog(): Promise<Catalog> {
  if (!catalog || Date.now() - loadedAt > 10 * 60_000) {
    loadedAt = Date.now();
    catalog = fetch(`${SITE}/components.json`).then((r) => {
      if (!r.ok) throw new Error(`catalogue fetch failed: ${r.status}`);
      return r.json() as Promise<Catalog>;
    });
    catalog.catch(() => (catalog = null));
  }
  return catalog;
}

const sources = new Map<string, string>();
async function getSource(file: string): Promise<string> {
  const hit = sources.get(file);
  if (hit) return hit;
  const r = await fetch(`${RAW}/${encodeURI(file)}`);
  if (!r.ok) throw new Error(`source fetch failed: ${r.status}`);
  const text = await r.text();
  sources.set(file, text);
  return text;
}

/* ---------------------------------------------------------------- format */
const fmt = (v: unknown) => (v === undefined ? "-" : JSON.stringify(v));
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
const importPath = (e: Effect) => `./effects${e.file === "CompleteOptional.tsx" ? "/optional" : ""}`;
const pageUrl = (e: Effect) => `${SITE}/effects/${e.slug}`;

function usage(e: Effect): string {
  const takesProgress = e.sharedProps || "progress" in e.props;
  const attrs = takesProgress ? " progress={progress}" : "";
  const tag = e.kind === "wrapper" ? `<${e.exportName}${attrs}>\n        <YourContent />\n      </${e.exportName}>` : `<${e.exportName}${attrs} />`;
  return [
    `import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";`,
    `import {${e.exportName}} from "${importPath(e)}";`,
    "",
    "export const Scene: React.FC = () => {",
    "  const frame = useCurrentFrame();",
    "  const progress = interpolate(frame, [6, 102], [0, 1], {extrapolateLeft: \"clamp\", extrapolateRight: \"clamp\"});",
    "  return (",
    "    <AbsoluteFill>",
    `      ${tag}`,
    "    </AbsoluteFill>",
    "  );",
    "};",
  ].join("\n");
}

function effectDoc(e: Effect, c: Catalog): string {
  const cat = c.categories.find((x) => x.id === e.category)?.name ?? e.category;
  const lines = [
    `# ${e.name} (\`${e.exportName}\`)`,
    "",
    e.description,
    "",
    `- Category: ${cat}. Kind: ${e.kind}.`,
    `- Import: \`import {${e.exportName}} from "${importPath(e)}";\` after copying the library into src/effects/ (see get_install_instructions).`,
    `- Source file: ${e.file} (get_effect_source returns it). Live preview and customizer: ${pageUrl(e)}`,
    e.requires?.length ? `- Requires: ${e.requires.join(", ")}` : "",
    e.sharedProps
      ? `- Also accepts the shared props: ${Object.keys(c.sharedProps).join(", ")}.`
      : "- Primitive: does not take the shared props.",
    ...(e.notes ?? []).map((n) => `- ${n}`),
    "",
    "## Props",
    "| Prop | Type | Default | Description |",
    "| --- | --- | --- | --- |",
    ...Object.entries(e.props).map(([k, p]) => `| \`${k}\`${p.required ? " (required)" : ""} | \`${cell(p.type)}\` | ${cell(fmt(p.default))} | ${cell(p.description)} |`),
    "",
  ];
  if (e.presets?.length) lines.push("## Presets", ...e.presets.map((p) => `- ${p.name}: ${p.description} \`${JSON.stringify(p.values)}\``), "");
  lines.push("## Usage", "```tsx", usage(e), "```");
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}

const INSTALL = `# Install the Remotion Effects Library

It is a folder of source files, not an npm package. Copy it into a Remotion 4 project:

\`\`\`bash
git clone --depth 1 https://github.com/${REPO}
mkdir -p src/effects
cp Remotion-Effects-Library/*.ts Remotion-Effects-Library/*.tsx src/effects/
cp -r Remotion-Effects-Library/core Remotion-Effects-Library/meta Remotion-Effects-Library/dither src/effects/

# Needed even if you don't use these effects: TypeScript checks every copied file.
# Match @remotion/motion-blur to the project's remotion version.
npm i ogl three @remotion/motion-blur
npm i -D @types/three

# Theme fonts
npm i @fontsource-variable/inter-tight @fontsource-variable/space-grotesk @fontsource-variable/fraunces @fontsource-variable/jetbrains-mono @fontsource/instrument-serif
\`\`\`

Don't copy \`gallery/\`. Import the fonts once at the top of src/Root.tsx:
\`import "@fontsource-variable/inter-tight";\`, \`import "@fontsource-variable/space-grotesk";\`, \`import "@fontsource-variable/fraunces";\`, \`import "@fontsource-variable/jetbrains-mono";\`, \`import "@fontsource/instrument-serif/400.css";\`, \`import "@fontsource/instrument-serif/400-italic.css";\`.

Then import effects from "./effects". Every effect is a pure function of \`progress\` (0..1): compute it from \`useCurrentFrame()\` with \`interpolate(..., {extrapolateLeft: "clamp", extrapolateRight: "clamp"})\`.
Wrapper effects animate their children, text effects take \`text\`, scene effects fill their parent box.

Agents that support skills can also install the usage guide: \`npx skills add ${REPO}\`.
Full catalogue as text: ${SITE}/llms-components.txt`;

/* ----------------------------------------------------------------- tools */
type Json = Record<string, unknown>;
const TOOLS = [
  {
    name: "search_effects",
    title: "Search effects",
    description:
      "Search the Remotion Effects Library (over 100 progress-driven motion effects for Remotion video: reveals, typography, transitions, charts, UI animation, light and texture, and more). Returns matching effects with slug, export name, category and a one-line description. Call with no query to list everything.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Words to match against name, description, tags and category, such as \"glitch text\" or \"bar chart\"." },
        category: { type: "string", description: "Optional category id from list_categories." },
        limit: { type: "number", description: "Max results (default 20, max 120)." },
      },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_effect",
    title: "Get effect",
    description: "Full documentation for one effect: what it does, its props with types and defaults, presets, notes, import line and a usage example.",
    inputSchema: { type: "object", properties: { slug: { type: "string", description: "Effect slug or export name, from search_effects." } }, required: ["slug"] },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_effect_source",
    title: "Get effect source",
    description: "The TypeScript source file that contains an effect, from the GitHub repo. Effects import shared helpers from core/, so copy the whole library for a working install (see get_install_instructions).",
    inputSchema: { type: "object", properties: { slug: { type: "string", description: "Effect slug or export name." } }, required: ["slug"] },
    annotations: { readOnlyHint: true, openWorldHint: true },
  },
  {
    name: "get_install_instructions",
    title: "Install instructions",
    description: "How to add the library to a Remotion project: files to copy, packages, fonts and how to drive effects with progress.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "list_categories",
    title: "List categories",
    description: "The effect families with their ids, descriptions and effect counts.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

function find(c: Catalog, slug: unknown): Effect {
  const s = String(slug ?? "").trim().toLowerCase();
  const e = c.effects.find((x) => x.slug === s || x.exportName.toLowerCase() === s);
  if (!e) throw new ToolError(`No effect "${String(slug)}". Use search_effects to find the slug.`);
  return e;
}

class ToolError extends Error {}

/** Words that carry no meaning in an effect search ("an effect where the text appears"). */
const STOP = new Set(
  "a an the and or of for to with by in on at as is it its that this then from into my our your some any one effect effects animation animated animate motion remotion video clip scene style like".split(" "),
);
/**
 * Plain words people use in a brief, mapped to the words the catalogue uses. Keys and values are
 * stems (see stem()). A query word matches an effect when the word or any of its synonyms does.
 */
const SYNONYMS: Record<string, string[]> = {
  chart: ["chart", "data", "bars", "gauge"],
  graph: ["chart", "data", "bars"],
  plot: ["chart", "data", "scatter"],
  bar: ["bars", "chart"],
  pie: ["chart", "ring", "gauge"],
  donut: ["chart", "ring", "gauge"],
  candle: ["candle", "ohlc", "finance"],
  stock: ["finance", "ohlc", "candle"],
  typography: ["text", "type", "letter", "words"],
  kinetic: ["text", "type", "letter"],
  letter: ["letter", "character", "text", "type"],
  character: ["character", "letter", "text"],
  word: ["words", "word", "text"],
  font: ["text", "type"],
  title: ["text", "type", "words"],
  headline: ["text", "type", "words"],
  caption: ["caption", "text", "words"],
  subtitle: ["caption", "text"],
  typing: ["typewriter", "type", "caret"],
  typewriter: ["typewriter", "type", "caret"],
  wipe: ["wipe", "reveals", "mask"],
  dissolve: ["dissolve", "dither", "reveals", "transitions"],
  reveal: ["reveal", "reveals", "mask", "wipe"],
  mask: ["mask", "reveals"],
  appear: ["enter", "reveal", "rise", "pop"],
  intro: ["enter", "reveal", "rise"],
  outro: ["exit"],
  disappear: ["exit"],
  counter: ["counter", "number", "numbers", "odometer"],
  count: ["counter", "number", "numbers"],
  number: ["number", "numbers", "counter", "stats"],
  stat: ["stats", "number", "counter"],
  percent: ["progress", "number", "gauge", "ring"],
  loading: ["progress", "loop"],
  progress: ["progress", "meter", "gauge"],
  camera: ["camera", "depth", "zoom", "parallax"],
  zoom: ["zoom", "camera", "depth"],
  parallax: ["parallax", "depth", "layers"],
  "3d": ["3d", "depth", "perspective", "extrude"],
  particle: ["particle", "paths", "dots", "trail"],
  trail: ["trail", "paths", "echo"],
  transition: ["transition", "transitions"],
  swipe: ["slide", "transitions", "wipe"],
  glow: ["glow", "light", "shine"],
  light: ["light", "glow", "shine", "texture"],
  grain: ["grain", "noise", "texture"],
  glitch: ["glitch", "chromatic", "scanlines"],
  retro: ["retro", "pixel", "dither", "scanlines"],
  ui: ["ui", "cards", "dock", "form"],
  app: ["ui", "cards", "dock"],
  interface: ["ui", "cards"],
  logo: ["logo"],
  background: ["background", "texture", "gradient", "grid"],
};
/** Rough English stem so "charts", "appears", "letters" and "typing" match their base word. */
function stem(w: string): string {
  if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

/** Splits text into stemmed words; "RisingMist" and "rising-mist" both give rising, mist. */
function tokens(text: string): string[] {
  return text
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map(stem);
}

/**
 * Phrases that mean "one unit at a time". Each becomes one query word whose terms count at full
 * weight, because the phrase, not its single words, carries the meaning.
 */
const PHRASES: [RegExp, string, string[]][] = [
  [/\b(?:letter|character|char)s? by (?:letter|character|char)s?\b|\bone (?:letter|character) at a time\b/g, "qletterbyletter", ["typewriter", "type", "caret", "scramble", "decode", "character"]],
  [/\bword by word\b|\bone word at a time\b/g, "qwordbyword", ["word", "caption", "typewriter", "type"]],
  [/\bone by one\b|\bone after another\b/g, "qonebyone", ["stagger", "sequence", "cascade"]],
];
const PHRASE_TERMS = new Map(PHRASES.map(([, key, terms]) => [key, terms.map(stem)]));

/** SYNONYMS keyed and valued by stem, so "typing" and "letters" find their entries. */
const SYN = new Map(Object.entries(SYNONYMS).map(([k, v]) => [stem(k), v.map(stem)]));

type Indexed = { e: Effect; name: Set<string>; tags: Set<string>; all: Set<string>; desc: string[] };
const indexCache = new WeakMap<Catalog, { docs: Indexed[]; df: Map<string, number> }>();
/** Word sets per effect plus document frequency per word, built once per catalogue load. */
function index(c: Catalog) {
  let ix = indexCache.get(c);
  if (ix) return ix;
  const docs = c.effects.map((e) => {
    const name = new Set(tokens(`${e.name} ${e.exportName}`));
    const tags = new Set([...e.tags.flatMap(tokens), ...tokens(e.category)]);
    const desc = tokens(e.description);
    return { e, name, tags, desc, all: new Set([...name, ...tags, ...desc]) };
  });
  const df = new Map<string, number>();
  for (const d of docs) for (const w of d.all) df.set(w, (df.get(w) ?? 0) + 1);
  ix = { docs, df };
  indexCache.set(c, ix);
  return ix;
}

/**
 * Ranked OR search over whole words. Each query word adds its best field score (name 3, tag or
 * category 2, description 1), times a rarity weight (IDF over the catalogue), so the rare word that
 * carries the meaning ("letter") outweighs a common one ("text"). Synonyms count at 0.6. Query words
 * that appear next to each other, in order, in an effect's description earn a phrase bonus.
 * An agent relaying a human brief ("text appears letter by letter") gets the closest effects first.
 */
function search(c: Catalog, args: Json) {
  let q = String(args.query ?? "").toLowerCase();
  for (const [re, key] of PHRASES) q = q.replace(re, ` ${key} `);
  const raw = tokens(q).filter((w) => !STOP.has(w));
  const words = [...new Set(raw)];
  const category = args.category ? String(args.category) : null;
  const limit = Math.max(1, Math.min(120, Number(args.limit) || 20));
  const { docs, df } = index(c);
  const pool = docs.filter((d) => !category || d.e.category === category);
  if (!words.length) return { total: pool.length, results: pool.slice(0, limit).map((d) => d.e), exact: true };
  const n = docs.length;
  const idf = (t: string) => Math.log((n + 1) / ((df.get(t) ?? 0) + 0.5));
  const syn = (w: string) => SYN.get(w) ?? [];
  const scored = pool
    .map((d) => {
      let score = 0;
      let hits = 0;
      const own = new Set<string>();
      for (const w of words) {
        let best = 0;
        const terms = PHRASE_TERMS.get(w)?.map((t) => [t, 1] as const) ?? [[w, 1] as const, ...syn(w).map((t) => [t, 0.6] as const)];
        for (const [term, weight] of terms) {
          const f = d.name.has(term) ? 3 : d.tags.has(term) ? 2 : d.all.has(term) ? 1 : 0;
          if (f && term === w) own.add(w);
          best = Math.max(best, f * weight * idf(term));
        }
        if (best > 0) {
          hits += 1;
          score += best;
        }
      }
      // Phrase bonus: consecutive query words found in order, at most one word apart, in the description.
      for (let i = 0; i + 1 < raw.length; i++) {
        const [a, b] = [raw[i], raw[i + 1]];
        if (a === b || !own.has(a) || !own.has(b)) continue;
        const at = d.desc.flatMap((t, j) => (t === a ? [j] : []));
        if (at.some((j) => d.desc.slice(j + 1, j + 3).includes(b))) score += 2;
      }
      return { e: d.e, hits, score: score + (hits && d.e.flagship ? 0.3 : 0) };
    })
    // Long briefs must hit at least two of their words, so one common word does not list everything.
    .filter((x) => x.hits >= (words.length >= 3 ? 2 : 1))
    .sort((a, b) => b.score - a.score || b.hits - a.hits);
  // Drop the long tail that only shares weak words with the brief.
  const top = scored[0]?.score ?? 0;
  const kept = scored.filter((x) => x.score >= top * 0.25);
  const exact = kept.some((x) => x.hits === words.length);
  return { total: kept.length, results: kept.slice(0, limit).map((x) => x.e), exact };
}

/** Soft contact line for custom work, shown where agents read. No prices. */
const CONTACT = "Need an effect that is not here? David Adeyemi, who built this library, makes custom effects on request: https://x.com/0xsaint_";

async function callTool(name: string, args: Json): Promise<{ text: string; results?: number }> {
  if (name === "get_install_instructions") return { text: `${INSTALL}\n\n${CONTACT}` };
  const c = await getCatalog();
  switch (name) {
    case "search_effects": {
      const { total, results, exact } = search(c, args);
      const row = (e: Effect) => `- ${e.slug} (\`${e.exportName}\`, ${e.category}, ${e.kind}): ${e.description}`;
      if (!results.length) {
        // Never a dead end: point at the families and a few flagship effects.
        const picks = c.effects.filter((e) => e.flagship).slice(0, 5);
        const cats = c.categories.map((x) => `- ${x.id}: ${x.name}. ${x.blurb}`);
        return {
          text: [
            `Nothing matches "${String(args.query ?? "")}" directly. The library's families are below; search_effects with category set lists one family.`,
            "",
            ...cats,
            ...(picks.length ? ["", "Some flagship effects:", ...picks.map(row)] : []),
            "",
            `Missing an effect? Ask for it: https://github.com/${REPO}/issues`,
            CONTACT,
          ].join("\n"),
          results: 0,
        };
      }
      const head = exact
        ? `${total} match${total === 1 ? "" : "es"}`
        : `No effect matches every word, so these are the closest ${total} (best first)`;
      const more = total > results.length ? `, showing ${results.length}` : "";
      const tail = exact ? "" : `\n\nNot quite it? ${CONTACT}`;
      return { text: `${head}${more}. Use get_effect with a slug for props and usage.\n\n${results.map(row).join("\n")}${tail}`, results: total };
    }
    case "get_effect":
      return { text: effectDoc(find(c, args.slug), c) };
    case "get_effect_source": {
      const e = find(c, args.slug);
      const src = await getSource(e.file);
      return { text: `// ${e.file} from https://github.com/${REPO}. The export you want is ${e.exportName}.\n${src}` };
    }
    case "list_categories":
      return {
        text: c.categories.map((x) => `- ${x.id}: ${x.name} (${c.effects.filter((e) => e.category === x.id).length}). ${x.blurb}`).join("\n"),
      };
    default:
      throw new RpcError(-32602, `Unknown tool: ${name}`);
  }
}

/* ------------------------------------------------------------- analytics */
function capture(event: string, distinct: string, props: Json, request: Request) {
  const key = process.env.POSTHOG_KEY ?? process.env.VITE_POSTHOG_KEY;
  if (!key) return;
  const host = process.env.POSTHOG_HOST ?? "https://us.i.posthog.com";
  waitUntil(
    fetch(`${host}/i/v0/e/`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        api_key: key,
        event,
        distinct_id: distinct,
        properties: {
          ...props,
          ua: (request.headers.get("user-agent") ?? "").slice(0, 200),
          country: request.headers.get("x-vercel-ip-country"),
          $process_person_profile: false,
        },
      }),
    }).catch(() => undefined),
  );
}

/* ------------------------------------------------------------- json-rpc */
class RpcError extends Error {
  constructor(public code: number, message: string) {
    super(message);
  }
}
type Msg = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Json };

async function handle(msg: Msg, request: Request): Promise<Json | null> {
  const isRequest = msg.id !== undefined && msg.id !== null;
  try {
    if (msg.jsonrpc !== "2.0" || typeof msg.method !== "string") throw new RpcError(-32600, "Invalid request");
    let result: Json;
    switch (msg.method) {
      case "initialize": {
        const p = msg.params ?? {};
        const asked = String(p.protocolVersion ?? "");
        const client = (p.clientInfo ?? {}) as Json;
        const clientName = String(client.name ?? "unknown").slice(0, 80);
        capture("mcp_initialize", `mcp:${clientName}`, { client: clientName, client_version: String(client.version ?? "").slice(0, 40), protocol: asked }, request);
        result = {
          protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER,
          instructions:
            "Remotion Effects Library: over 100 progress-driven motion effects for Remotion video, as React components. Use search_effects to find one, get_effect for props and usage, get_install_instructions once per project. Every effect is driven by a progress value from 0 to 1. " + CONTACT,
        };
        break;
      }
      case "ping":
        result = {};
        break;
      case "tools/list":
        result = { tools: TOOLS };
        break;
      case "tools/call": {
        const p = msg.params ?? {};
        const name = String(p.name ?? "");
        const args = (p.arguments ?? {}) as Json;
        const client = request.headers.get("user-agent")?.slice(0, 80) ?? "unknown";
        const log = { tool: name, query: args.query ? String(args.query).slice(0, 80) : null, slug: args.slug ? String(args.slug).slice(0, 80) : null, category: args.category ?? null };
        try {
          const out = await callTool(name, args);
          capture("mcp_tool_call", `mcp:${client}`, { ...log, results: out.results ?? null, ok: true }, request);
          result = { content: [{ type: "text", text: out.text }] };
        } catch (e) {
          if (e instanceof RpcError) throw e;
          capture("mcp_tool_call", `mcp:${client}`, { ...log, ok: false, error: String((e as Error).message).slice(0, 120) }, request);
          result = { content: [{ type: "text", text: (e as Error).message }], isError: true };
        }
        break;
      }
      default:
        if (!isRequest) return null; // notifications such as notifications/initialized
        throw new RpcError(-32601, `Method not found: ${msg.method}`);
    }
    return isRequest ? { jsonrpc: "2.0", id: msg.id, result } : null;
  } catch (e) {
    if (!isRequest) return null;
    const err = e instanceof RpcError ? e : new RpcError(-32603, "Internal error");
    return { jsonrpc: "2.0", id: msg.id ?? null, error: { code: err.code, message: err.message } };
  }
}

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, GET, OPTIONS",
  "access-control-allow-headers": "content-type, accept, mcp-protocol-version, mcp-session-id, authorization",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...CORS } });

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  }
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.map((m) => handle(m as Msg, request)))).filter(Boolean);
    return out.length ? json(out) : new Response(null, { status: 202, headers: CORS });
  }
  const out = await handle(body as Msg, request);
  return out ? json(out) : new Response(null, { status: 202, headers: CORS });
}

/** No server-initiated stream: this server only answers requests. */
export function GET(request: Request): Response {
  if ((request.headers.get("accept") ?? "").includes("text/event-stream")) return new Response(null, { status: 405, headers: { allow: "POST", ...CORS } });
  return new Response(
    `Remotion Effects Library MCP server.\n\nAdd it to your coding assistant as a remote (Streamable HTTP) MCP server:\n  ${SITE}/mcp\n\nClaude Code: claude mcp add --transport http remotion-effects ${SITE}/mcp\nTools: ${TOOLS.map((t) => t.name).join(", ")}\n`,
    { status: 200, headers: { "content-type": "text/plain; charset=utf-8", ...CORS } },
  );
}

export function DELETE(): Response {
  return new Response(null, { status: 405, headers: { allow: "POST", ...CORS } });
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS });
}
