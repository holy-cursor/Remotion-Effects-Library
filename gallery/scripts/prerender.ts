// Writes one static HTML file per route after `vite build` (`postbuild`), so crawlers
// and agents that do not run JavaScript still get each page's text: effect name,
// description, usage code, props, notes and presets. The app replaces this markup
// with the interactive gallery as soon as its script runs.
//
// Outputs into dist/ (served with Vercel cleanUrls, so /effects/iris -> effects/iris.html):
//   index.html               home
//   effects.html             all effects
//   effects/<slug>.html      one per effect
//   category/<id>.html       one per family
//   sitemap.xml, llms.txt    discovery files
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CATEGORIES, EFFECTS, SHARED_PROPS } from "../../meta/effects";
import type { EffectMeta, PropSpec } from "../../meta/schema";
import { createElementPayload, serializeElementPayloadForHtml } from "@remotion/studio-protocol";
import { defaultsFor, ORDER } from "../src/lib/state";
import { compositionSnippet, installSnippet, usageSnippet } from "../src/lib/snippet";
import { CATEGORY_LABELS, ELEMENT_DEFS, type ElementDef } from "../src/elements/catalog";

const SITE = "https://effects.davidade.xyz";
const REPO = "https://github.com/holy-cursor/Remotion-Effects-Library";
const NAME = "Remotion Effects Library";
const HOME = "https://www.davidade.xyz";
/** Same Person node as https://www.davidade.xyz/ so both hosts assert one entity. */
const PERSON = {
  "@type": "Person",
  "@id": `${HOME}/#person`,
  name: "David Adeyemi",
  alternateName: "Saint",
  url: `${HOME}/`,
  jobTitle: "Motion Designer and Creative Director",
  sameAs: ["https://x.com/0xsaint_", "https://github.com/holy-cursor", "https://www.behance.net/davidadeyemi24"],
};
/** Notes on davidade.xyz that cite this library, as [title, path]. */
const NOTES: [string, string][] = [
  ["What a forward deployed editor actually does", "/what-is-a-forward-deployed-editor"],
  ["Hiring a motion designer who writes the code", "/hire-a-motion-designer-who-codes"],
  ["Keep the decisions, not the keystrokes", "/keep-creative-control-when-ai-edits"],
];

/** Soft contact line for custom work. No prices. Same text as src/ui/Signup.tsx. */
const TALK = `<p class="talk">Have an idea or need a custom effect? <a href="https://x.com/0xsaint_">Talk to me</a></p>`;
/** Static signup form for visitors without JavaScript. Shown only when the Kit form id is set at build time. */
const SIGNUP_ON = Boolean(process.env.VITE_KIT_FORM_ID);
const signupForm = (back: string) =>
  SIGNUP_ON
    ? `<form class="signup" action="/api/subscribe" method="post"><div class="signup-t"><b>Get new effects by email</b><span class="muted">A short note when new effects land. No spam, unsubscribe any time.</span></div><div class="signup-row"><input type="email" name="email" required placeholder="you@example.com" aria-label="Email address" autocomplete="email" /><input class="signup-trap" name="website" tabindex="-1" aria-hidden="true" autocomplete="off" /><input type="hidden" name="source" value="footer" /><input type="hidden" name="back" value="${back}" /><button class="btn primary" type="submit">Subscribe</button></div></form>`
    : "";

/**
 * Last commit date (YYYY-MM-DD) of each library source file, from git history. Used for sitemap
 * <lastmod> and dateModified. A shallow clone (as on Vercel) only knows recent commits, so a file
 * not touched inside that window gets no date at all rather than a wrong one.
 */
const fileDates = (() => {
  const dates = new Map<string, string>();
  try {
    const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const log = execFileSync("git", ["log", "--format=@%cs", "--name-only", "--", "*.ts", "*.tsx"], { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    let day = "";
    for (const line of log.split("\n")) {
      if (line.startsWith("@")) day = line.slice(1);
      else if (line && day && !dates.has(line)) dates.set(line, day);
    }
  } catch {
    // No git available: leave dates out.
  }
  return dates;
})();
const modified = (file: string) => fileDates.get(file);
const newest = (items: readonly EffectMeta[]) =>
  items.map((m) => modified(m.file)).filter((d): d is string => Boolean(d)).sort().at(-1);

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, "../dist");
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
if (!template.includes('<div id="root"></div>')) throw new Error("prerender: dist/index.html has no empty #root (already prerendered?)");

const esc = (s: unknown) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const catName = (id: string) => CATEGORIES.find((c) => c.id === id)?.name ?? id;
const fmtDefault = (s: PropSpec) => (s.default === undefined ? "—" : JSON.stringify(s.default));
const importPath = (m: EffectMeta) => `./effects${m.file === "CompleteOptional.tsx" ? "/optional" : ""}`;
/** JSON for a <script> block: no "</script>" breakout. */
const ld = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");

/* ------------------------------------------------------------------ chrome */
function header(active: "home" | "effects" | "families" | "elements") {
  const on = (k: string) => (k === active ? ' class="on"' : "");
  return `<header class="top"><div class="top-left"><a class="brand" href="/"><span class="mark"></span><b>${NAME}</b></a><nav aria-label="Main"><a href="/effects"${on("effects")}>Effects</a><a href="/elements"${on("elements")}>Elements</a><a href="/category/${CATEGORIES[0].id}"${on("families")}>Families</a><a href="/llms-components.txt">For agents</a></nav></div><span class="spacer"></span><div class="top-right"><a class="btn" href="${REPO}">GitHub</a></div></header>`;
}

/* --------------------------------------------------------------- elements */
const elementsSrc = path.resolve(here, "../src/elements/sources");
function elementPayload(def: ElementDef) {
  const sourceCode = fs.readFileSync(path.join(elementsSrc, def.sourceFile), "utf8");
  return createElementPayload({
    displayName: def.displayName,
    slug: def.slug,
    sourceCode,
    dependencies: def.dependencies,
    dimensions: def.dimensions,
    durationInFrames: def.durationInFrames,
    initialProps: def.initialProps,
    installationMode: "wrapped",
  });
}

function elementsIndexPage(): Page {
  const cards = ELEMENT_DEFS.map(
    (d) => `<a class="card" href="/elements/${d.slug}"><div class="thumb"></div><div class="meta"><b>${esc(d.displayName)}</b><p>${esc(d.description)}</p></div></a>`,
  ).join("");
  const main = `<div class="page-pad"><div class="crumbs mono"><a href="/">Effects</a><span>/</span><span>Remotion Elements</span></div><h1 class="page-title">Remotion Elements</h1><p class="fx-desc">${ELEMENT_DEFS.length} flagship effects packaged as self-contained .element.tsx files for Remotion Elements. Install them directly into Remotion Studio, drag one onto your timeline, or add the whole library.</p><div class="grid">${cards}</div></div>`;
  const url = `${SITE}/elements`;
  return {
    file: "elements.html",
    url,
    title: `Remotion Elements · ${NAME}`,
    description: `${ELEMENT_DEFS.length} flagship Remotion Effects packaged as self-contained .element.tsx files. Install them directly into Remotion Studio, drag them onto a timeline, or add the library.`,
    body: header("elements") + main,
    jsonLd: [
      {
        "@type": "CollectionPage",
        name: `Remotion Elements · ${NAME}`,
        url,
        isPartOf: { "@id": `${SITE}/#library` },
        hasPart: ELEMENT_DEFS.map((d) => ({ "@type": "SoftwareSourceCode", name: d.displayName, url: `${SITE}/elements/${d.slug}` })),
      },
    ],
  };
}

function elementPage(def: ElementDef): Page {
  const url = `${SITE}/elements/${def.slug}`;
  const payload = elementPayload(def);
  const cli = `npx remotion elements use ${url}`;
  const deps = def.dependencies.length
    ? def.dependencies.map((d) => `<code>${esc(d.name)}${d.version ? "@" + esc(d.version) : ""}</code>`).join(", ")
    : "No extra packages";
  const main = `<div class="page-pad"><div class="crumbs mono"><a href="/elements">Remotion Elements</a><span>/</span><span>${esc(def.displayName)}</span></div><h1 class="page-title">${esc(def.displayName)}</h1><p class="fx-desc">${esc(def.description)}</p><div class="plate"><div class="stage-wrap"><div class="stage"></div></div></div><section class="doc-tabs"><div class="doc-body"><h2>Install</h2>${code("Terminal", cli)}<h2>Details</h2><ul class="notes"><li>Element slug: <code>${esc(def.slug)}</code></li><li>Category: <a href="/category/${esc(def.category)}">${esc(CATEGORY_LABELS[def.category] ?? def.category)}</a></li><li>Source file: <code>${esc(def.sourceFile)}</code> (single self-contained file)</li><li>Dimensions: ${def.dimensions.width} × ${def.dimensions.height}, ${def.durationInFrames} frames at 30 fps</li><li>Dependencies: ${deps}</li><li>Original effect: <a href="/effects/${esc(def.effectSlug)}">${esc(def.displayName)}</a></li></ul></div></section></div>`;
  return {
    file: `elements/${def.slug}.html`,
    url,
    title: `${def.displayName} · Remotion Elements · ${NAME}`,
    description: `${def.displayName}: ${def.description} A self-contained Remotion Element (.element.tsx) you can install directly in Remotion Studio.`,
    body: header("elements") + main,
    jsonLd: [
      {
        "@type": "SoftwareSourceCode",
        name: `${def.displayName} (Remotion Element)`,
        description: def.description,
        url,
        codeRepository: REPO,
        programmingLanguage: "TypeScript",
        runtimePlatform: "Remotion 4",
        license: "https://opensource.org/licenses/MIT",
        author: { "@id": PERSON["@id"] },
        isPartOf: { "@id": `${SITE}/#library` },
      },
      breadcrumbs([["Elements", `${SITE}/elements`], [def.displayName, url]]),
    ],
    elementPayload: serializeElementPayloadForHtml(payload),
  };
}

function sidebar(current?: string) {
  const groups = CATEGORIES.map((c) => {
    const items = EFFECTS.filter((m) => m.category === c.id);
    const li = items.map((m) => `<li><a href="/effects/${m.slug}"${m.slug === current ? ' class="on"' : ""}>${esc(m.name)}</a></li>`).join("");
    return `<div><h4><a href="/category/${c.id}">${esc(c.name)}</a><span>${items.length}</span></h4><ul>${li}</ul></div>`;
  }).join("");
  return `<nav class="side" aria-label="All effects">${groups}</nav>`;
}

// Main before the sidebar in source order: the page's own text comes first for crawlers; CSS grid areas keep the list on the left.
const layout = (current: string | undefined, main: string) => `<div class="layout"><main class="main">${main}</main>${sidebar(current)}</div>`;

const code = (label: string, body: string) =>
  `<div class="code"><div class="code-head"><span class="mono faint">${esc(label)}</span></div><pre><code>${esc(body)}</code></pre></div>`;

function propsTable(m: EffectMeta) {
  const own = Object.entries(m.props);
  const shared = m.sharedProps ? Object.entries(SHARED_PROPS).filter(([k]) => !(k in m.props)) : [];
  const row = ([k, s]: [string, PropSpec], isShared: boolean) =>
    `<tr${isShared ? ' class="shared"' : ""}><td>${esc(k)}${s.required ? '<span class="req" title="Required">*</span>' : ""}</td><td><code>${esc(s.type)}</code></td><td><code>${esc(fmtDefault(s))}</code></td><td class="muted">${isShared ? '<span class="badge">shared</span> ' : ""}${esc(s.description)}</td></tr>`;
  return `<div class="code" style="overflow-x:auto"><table class="props"><thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead><tbody>${own.map((e) => row(e, false)).join("")}${shared.map((e) => row(e, true)).join("")}</tbody></table></div>`;
}

/* ------------------------------------------------------------------ pages */
type Page = { file: string; url: string; title: string; description: string; body: string; jsonLd: unknown[]; lastmod?: string; elementPayload?: string };

const library = {
  "@type": "SoftwareSourceCode",
  "@id": `${SITE}/#library`,
  name: NAME,
  description: `${EFFECTS.length} progress-driven motion effects for Remotion video, written as React components. Each effect is a pure function of one progress value from 0 to 1.`,
  url: `${SITE}/`,
  codeRepository: REPO,
  programmingLanguage: ["TypeScript", "React"],
  license: "https://opensource.org/licenses/MIT",
  runtimePlatform: "Remotion 4",
  author: PERSON,
};

function effectPage(m: EffectMeta): Page {
  const o = ORDER.findIndex((x) => x.slug === m.slug);
  const prev = ORDER[(o - 1 + ORDER.length) % ORDER.length];
  const next = ORDER[(o + 1) % ORDER.length];
  const defaults = defaultsFor(m, "dark");
  const facts = [
    `Category: <a href="/category/${m.category}">${esc(catName(m.category))}</a>`,
    `Kind: ${esc(m.kind)}`,
    `Export: <code>${esc(m.exportName)}</code> from <code>${esc(importPath(m))}</code>`,
    `Source: <a href="${REPO}/blob/main/${encodeURI(m.file)}"><code>${esc(m.file)}</code></a>`,
    m.requires?.length ? `Requires: ${m.requires.map((r) => `<code>${esc(r)}</code>`).join(", ")}` : "",
    m.sharedProps ? "Accepts the shared props (progress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens)." : "Primitive: does not take the shared props.",
  ].filter(Boolean);
  const notes = m.notes?.length ? `<h2>Notes</h2><ul class="notes">${m.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : "";
  const presets = m.presets?.length
    ? `<h2>Presets</h2><ul class="notes">${m.presets.map((p) => `<li><b>${esc(p.name)}</b>: ${esc(p.description)} <code>${esc(JSON.stringify(p.values))}</code></li>`).join("")}</ul>`
    : "";
  const main = `<article class="fx-page"><div class="fx-main" style="min-width:0">
<div class="fx-top"><div><div class="crumbs"><a href="/effects">Effects</a><span>/</span><a href="/category/${m.category}">${esc(catName(m.category))}</a></div>
<h1 class="fx-title">${esc(m.name)}</h1><p class="fx-desc">${esc(m.description)}</p></div></div>
<div class="plate"><div class="stage-wrap"><div class="stage"></div></div></div>
<section class="doc-tabs"><div class="doc-body">
<h2>Usage</h2>${code("Scene.tsx", usageSnippet(m, defaults, defaults))}${code("Root.tsx", compositionSnippet(m))}${code("Install", installSnippet(m))}
<h2>Details</h2><ul class="notes">${facts.map((f) => `<li>${f}</li>`).join("")}</ul>
<h2>Props</h2>${propsTable(m)}${notes}${presets}
<p class="crumbs"><a href="/effects/${prev.slug}" rel="prev">Previous: ${esc(prev.name)}</a><span>·</span><a href="/effects/${next.slug}" rel="next">Next: ${esc(next.name)}</a></p>
</div></section>${TALK}</div></article>`;
  const url = `${SITE}/effects/${m.slug}`;
  return {
    file: `effects/${m.slug}.html`,
    url,
    lastmod: modified(m.file),
    title: `${m.name} · ${NAME}`,
    description: `${m.name}: ${m.description} A progress-driven Remotion effect (${catName(m.category)}) with typed props, presets and copy-paste usage code.`,
    body: header("effects") + layout(m.slug, main),
    jsonLd: [
      {
        "@type": "SoftwareSourceCode",
        name: `${m.name} (${m.exportName})`,
        description: m.description,
        url,
        codeRepository: REPO,
        programmingLanguage: "TypeScript",
        runtimePlatform: "Remotion 4",
        keywords: m.tags.join(", "),
        license: "https://opensource.org/licenses/MIT",
        isAccessibleForFree: true,
        author: { "@id": PERSON["@id"] },
        isPartOf: { "@id": `${SITE}/#library` },
        ...(modified(m.file) ? { dateModified: modified(m.file) } : {}),
      },
      breadcrumbs([["Effects", `${SITE}/effects`], [catName(m.category), `${SITE}/category/${m.category}`], [m.name, url]]),
    ],
  };
}

function breadcrumbs(items: [string, string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
  };
}

function cards(items: readonly EffectMeta[]) {
  return `<div class="grid">${items
    .map((m) => `<a class="card" href="/effects/${m.slug}"><div class="thumb"></div><div class="meta"><b>${esc(m.name)}</b><p>${esc(m.description)}</p></div></a>`)
    .join("")}</div>`;
}

function indexPage(file: string, urlPath: string, title: string, blurb: string, items: readonly EffectMeta[], active: "effects" | "families"): Page {
  const main = `<div class="page-pad"><div class="crumbs mono"><a href="/">Effects</a><span>/</span><span>${esc(title)}</span></div><h1 class="page-title">${esc(title)}</h1><p class="fx-desc">${esc(blurb)}</p>${cards(items)}</div>`;
  const url = SITE + urlPath;
  return {
    file,
    url,
    lastmod: newest(items),
    title: `${title} · ${NAME}`,
    description: `${title}: ${blurb} ${items.length} progress-driven Remotion effects.`,
    body: header(active) + layout(undefined, main),
    jsonLd: [
      {
        "@type": "CollectionPage",
        name: `${title} · ${NAME}`,
        url,
        isPartOf: { "@id": `${SITE}/#library` },
        hasPart: items.map((m) => ({ "@type": "SoftwareSourceCode", name: m.name, url: `${SITE}/effects/${m.slug}` })),
      },
    ],
  };
}

function homePage(): Page {
  const families = CATEGORIES.map((c) => {
    const items = EFFECTS.filter((m) => m.category === c.id);
    return `<li><h3><a href="/category/${c.id}">${esc(c.name)}</a> <span class="faint">${items.length}</span></h3><p>${esc(c.blurb)}</p><p>${items
      .map((m) => `<a href="/effects/${m.slug}">${esc(m.name)}</a>`)
      .join(", ")}</p></li>`;
  }).join("");
  const body = `${header("home")}<main class="main landing-main"><div class="lp">
<section class="lp-hero"><div class="lp-intro"><p class="lp-kicker">${NAME} · ${EFFECTS.length} components</p>
<h1>Good motion shouldn't <em>start from scratch.</em></h1>
<p class="lp-sub">Reusable motion effects for Remotion. Play them in the browser, dial in the details, and copy the code into your video.</p>
<div class="lp-cta"><a class="btn primary lg" href="/effects">Explore effects</a><a class="btn lg" href="${REPO}">View on GitHub</a></div>
<ul class="lp-stats" aria-label="Library at a glance"><li><b>${EFFECTS.length}</b> effects</li><li><b>${CATEGORIES.length}</b> categories</li><li>Fully customizable</li></ul>
<p class="lp-elements-link"><a href="/elements">Remotion Elements</a>: install these effects directly into Remotion Studio.</p></div></section>
<section class="lp-sec"><h2>How it works</h2><p>Every effect is a React component driven by one <code>progress</code> value from 0 to 1. Compute it from <code>useCurrentFrame()</code> with <code>interpolate</code>, pass it in, and the effect draws that moment. Effects share one set of props for theme, palette, accent, font, background, speed and grain. Each effect page has a live player, a customize panel, presets, usage code and a typed props table.</p>
<p>Install it as an agent skill: <code>npx skills add holy-cursor/Remotion-Effects-Library</code>. The installed skill is called <code>remotion-effects-library</code>.</p>
<p>For AI agents: the full catalogue with every prop and preset is in <a href="/llms-components.txt">llms-components.txt</a> (also <a href="/components.json">components.json</a>), and the agent skill is <a href="${REPO}/blob/main/SKILL.md">SKILL.md</a>.</p>
<p>MCP server for coding assistants: <code>${SITE}/mcp</code> (Streamable HTTP). It can search effects, return an effect's props and usage, and fetch its source. In Claude Code: <code>claude mcp add --transport http remotion-effects ${SITE}/mcp</code>.</p></section>
<section class="lp-sec"><h2>How I use it</h2><p>I build launch films and AI editing workflows in code, and this library is part of that kit. I've written about how that works:</p><ul>${NOTES.map(([t, p]) => `<li><a href="${HOME}${p}">${esc(t)}</a></li>`).join("")}</ul></section>
<section class="lp-sec"><h2>The collection</h2><ol class="families">${families}</ol></section>
<section class="lp-keep">${signupForm("/")}${TALK}</section>
<footer class="lp-foot"><div><b>${NAME}</b> <span class="faint">An independent motion design resource by <a href="${HOME}/" rel="author">David Adeyemi</a>. Built with Remotion and React.</span></div><nav aria-label="Footer"><a href="${REPO}">GitHub</a><a href="https://x.com/0xsaint_">X</a><a href="${HOME}/notes">Notes from the rabbit hole</a><a href="/effects">Browse effects</a><a href="/privacy">Privacy</a></nav></footer>
</div></main>`;
  return {
    file: "index.html",
    url: `${SITE}/`,
    lastmod: newest(EFFECTS),
    title: `${NAME}: ${EFFECTS.length} progress-driven motion effects`,
    description: `${EFFECTS.length} reusable motion effects for Remotion video: reveals, typography, transitions, charts, UI animation and more. Each one is a React component driven by a single progress value, with a live playground, presets and copy-paste code.`,
    body,
    jsonLd: [library, { "@type": "WebSite", name: NAME, url: `${SITE}/` }],
  };
}

/* ------------------------------------------------------------------ write */
function render(p: Page) {
  const head = [
    `<link rel="canonical" href="${p.url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${NAME}" />`,
    `<meta property="og:title" content="${esc(p.title)}" />`,
    `<meta property="og:description" content="${esc(p.description)}" />`,
    `<meta property="og:url" content="${p.url}" />`,
    `<meta name="twitter:title" content="${esc(p.title)}" />`,
    `<meta name="twitter:description" content="${esc(p.description)}" />`,
    `<script type="application/ld+json">${ld({ "@context": "https://schema.org", "@graph": p.jsonLd })}</script>`,
    ...(p.elementPayload ? [`<script type="application/vnd.remotion.element+json">${p.elementPayload}</script>`] : []),
  ].join("\n    ");
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(p.description)}" />`)
    .replace("</head>", `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${p.body}</div>`);
}

const pages: Page[] = [
  homePage(),
  indexPage("effects.html", "/effects", "All effects", "Every effect in the library.", EFFECTS, "effects"),
  ...CATEGORIES.map((c) => indexPage(`category/${c.id}.html`, `/category/${c.id}`, c.name, c.blurb, EFFECTS.filter((m) => m.category === c.id), "families")),
  ...EFFECTS.map(effectPage),
  elementsIndexPage(),
  ...ELEMENT_DEFS.map(elementPage),
];

for (const p of pages) {
  const out = path.join(dist, p.file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, render(p));
}

/* ---------------------------------------------------------------- privacy */
// Static page with no app script: /privacy is not an app route, so the gallery must not mount over it.
// Keep this list in step with src/lib/track.ts and middleware.ts.
const privacy: Page = {
  file: "privacy.html",
  url: `${SITE}/privacy`,
  title: `Privacy · ${NAME}`,
  description: `What ${NAME} records about visits, and what it never collects.`,
  jsonLd: [{ "@type": "WebPage", name: `Privacy · ${NAME}`, url: `${SITE}/privacy`, author: { "@id": PERSON["@id"] } }],
  body: `${header("home")}<main class="main landing-main"><div class="lp"><section class="lp-sec">
<h1>Privacy</h1>
<p>The library is free and stays free. Nothing here needs an account, and no code you copy contains tracking.</p>
<h2>What I record</h2>
<ul>
<li>Anonymous usage events through PostHog: pages viewed, which effects are copied, which settings are changed, what is searched and whether the search found anything, and clicks on outside links. This tells me which effects are useful and which are missing.</li>
<li>Requests from AI crawlers, AI assistants and scripts to this site and its agent files (<code>llms.txt</code>, <code>components.json</code>): the page, the user agent, the referring site and the country.</li>
<li>Referrer and campaign tags (<code>utm_</code>) on the link you came from.</li>
<li>Calls to the MCP server at <code>/mcp</code>: the assistant's name and version, the tool used and the search words or effect asked for.</li>
</ul>
<h2>Email list</h2>
<p>If you sign up for new effects by email, your address goes to <a href="https://kit.com/">Kit</a>, which sends the confirmation email and the updates. I only use it to tell you about new effects and library updates. Every email has an unsubscribe link. The signup event I record says where on the site you signed up, not your address.</p>
<h2>What I don't collect</h2>
<ul>
<li>No cookies and no stored visitor ID. Each visit is anonymous and isn't linked to the next one.</li>
<li>No IP addresses are stored, no session recordings, no fingerprinting, no advertising trackers, and nothing is sold or shared.</li>
<li>If your browser sends Do Not Track, no usage events are sent.</li>
</ul>
<p>Questions: <a href="https://x.com/0xsaint_">@0xsaint_ on X</a> or an issue on <a href="${REPO}/issues">GitHub</a>.</p>
</section></div></main>`,
};
fs.writeFileSync(
  path.join(dist, privacy.file),
  render(privacy)
    .replace(/<script type="module"[^>]*><\/script>\s*/g, "")
    .replace(/<link rel="modulepreload"[^>]*>\s*/g, ""),
);
pages.push(privacy);

// <lastmod> is the last commit that changed the effect's source file, never the build date:
// a build date would restamp every page on every deploy and make the signal meaningless.
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${p.url}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ""}</url>`)
    .join("\n")}\n</urlset>\n`,
);

fs.writeFileSync(
  path.join(dist, "llms.txt"),
  [
    `# ${NAME}`,
    "",
    `> ${EFFECTS.length} progress-driven motion effects for Remotion video, written as React components. Every effect is a pure function of one \`progress\` value from 0 to 1. Source: ${REPO}. License: MIT.`,
    "",
    "## Install",
    "",
    "```bash",
    "npx skills add holy-cursor/Remotion-Effects-Library",
    "```",
    "",
    "The installed skill is called `remotion-effects-library`. The agent then copies the effect files into the project as a local folder; it is not an npm package.",
    "",
    "## Agent files",
    `- [Component manifest](${SITE}/llms-components.txt): every effect with its props, defaults, notes and presets, plus shared props, palettes and usage rules.`,
    `- [components.json](${SITE}/components.json): the same catalogue as JSON.`,
    `- [Agent skill](${REPO}/blob/main/SKILL.md): how to choose, configure and sequence effects.`,
    "",
    "## Remotion Elements",
    "",
    "Self-contained `.element.tsx` files for Remotion Elements. Install one directly into Remotion Studio with the Remotion CLI:",
    "",
    "```bash",
    ...ELEMENT_DEFS.map((d) => `npx remotion elements use ${SITE}/elements/${d.slug}`),
    "```",
    "",
    `- [Remotion Elements](${SITE}/elements): all ${ELEMENT_DEFS.length} Elements with live previews, editable initial props and source.`,
    ...ELEMENT_DEFS.map((d) => `- [${d.displayName}](${SITE}/elements/${d.slug}): ${d.description}`),
    "",
    "## MCP server",
    "",
    `Remote MCP server (Streamable HTTP): ${SITE}/mcp. Tools: search_effects, get_effect, get_effect_source, get_install_instructions, list_categories. Claude Code: \`claude mcp add --transport http remotion-effects ${SITE}/mcp\`.`,
    "",
    "## Author",
    "",
    `- [David Adeyemi](${HOME}/): built and maintains this library. Known online as Saint.`,
    `- Need an effect that is not here? David builds custom effects on request: https://x.com/0xsaint_`,
    `- [Notes from the rabbit hole](${HOME}/notes): notes on code-built video and AI editing workflows.`,
    ...NOTES.map(([t, p]) => `- [${t}](${HOME}${p})`),
    "",
    ...CATEGORIES.flatMap((c) => [
      `## ${c.name}`,
      "",
      ...EFFECTS.filter((m) => m.category === c.id).map((m) => `- [${m.name}](${SITE}/effects/${m.slug}): ${m.description}`),
      "",
    ]),
  ].join("\n"),
);

console.log(`prerender: ${pages.length} pages, sitemap.xml, llms.txt`);
