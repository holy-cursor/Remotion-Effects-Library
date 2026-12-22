import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { isInsideStudio } from "@remotion/studio-protocol";
import { CATEGORIES, EFFECTS, EFFECTS_BY_SLUG } from "../../meta/effects";
import type { EffectMeta } from "../../meta/schema";
import { MISSING_EXPORTS } from "./preview/bindings";
import { defaultsFor, go, isAppPath, ORDER, useRoute, useSiteTheme, type SiteTheme } from "./lib/state";
import { EffectPage } from "./pages/EffectPage";
import { ElementsIndexPage } from "./pages/ElementsIndexPage";
import { ElementPage } from "./pages/ElementPage";
import { ELEMENT_BY_SLUG } from "./elements/catalog";
import { Landing } from "./pages/Landing";
import { Icon, Toaster } from "./ui/bits";
import { LiveCard } from "./ui/Stage";
import { Signup, SIGNUP_ON } from "./ui/Signup";
import { debounced, track } from "./lib/track";

const byCat = (id: string) => EFFECTS.filter((m) => m.category === id);
const match = (m: EffectMeta, q: string) => {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return [m.name, m.exportName, m.description, m.category, ...m.tags].join(" ").toLowerCase().includes(s);
};

/* ------------------------------------------------------------------ search */
/** Queries are logged once typing stops; zero-result queries are the missing-effects list. */
const trackSearch = debounced((surface: string, q: string, results: number) => {
  track("search", { surface, q: q.trim().toLowerCase().slice(0, 80), results });
}, 900);
const requestUrl = (q: string) =>
  `https://github.com/holy-cursor/Remotion-Effects-Library/issues/new?title=${encodeURIComponent(`Effect request: ${q.trim().slice(0, 80)}`)}&body=${encodeURIComponent(
    "What should the effect do, and where would you use it?\n\nA link to a video or reference helps.",
  )}`;

function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => EFFECTS.filter((m) => match(m, q)).slice(0, 40), [q]);
  useEffect(() => {
    if (q.trim().length >= 2) trackSearch("palette", q, EFFECTS.filter((m) => match(m, q)).length);
  }, [q]);
  useEffect(() => {
    if (open) {
      setQ("");
      setI(0);
      setTimeout(() => input.current?.focus(), 0);
    }
  }, [open]);
  if (!open) return null;
  const pick = (m?: EffectMeta) => {
    if (!m) return;
    track("search_select", { q: q.trim().slice(0, 80), slug: m.slug, rank: results.indexOf(m) + 1 });
    go(`/effects/${m.slug}`);
    onClose();
  };
  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className="palette" role="dialog" aria-label="Search effects" onMouseDown={(e) => e.stopPropagation()}>
        <input
          ref={input}
          value={q}
          placeholder={`Search ${EFFECTS.length} effects by name, tag or category…`}
          onChange={(e) => {
            setQ(e.target.value);
            setI(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setI((x) => Math.min(results.length - 1, x + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setI((x) => Math.max(0, x - 1));
            } else if (e.key === "Enter") pick(results[i]);
            else if (e.key === "Escape") onClose();
          }}
        />
        <ul role="listbox">
          {results.map((m, k) => (
            <li key={m.slug} role="option" aria-selected={k === i} className={k === i ? "on" : ""} onMouseEnter={() => setI(k)} onClick={() => pick(m)}>
              <b style={{ fontWeight: 550 }}>{m.name}</b>
              <span className="faint" style={{ fontSize: 12 }}>
                {m.exportName}
              </span>
              <span className="cat mono">{CATEGORIES.find((c) => c.id === m.category)?.name}</span>
            </li>
          ))}
          {!results.length && (
            <li className="faint">
              No effect matches “{q}”.{" "}
              <a href={requestUrl(q)} target="_blank" rel="noopener" onClick={() => track("effect_request_click", { q: q.trim().slice(0, 80), surface: "palette" })}>
                Ask for it on GitHub
              </a>
            </li>
          )}
        </ul>
        {!results.length && q.trim().length >= 2 && SIGNUP_ON && (
          <div className="palette-signup">
            <Signup source="search" title="Get an email when new effects land" compact />
          </div>
        )}
        <div className="foot">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>Enter</kbd> open
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- sidebar */
function Sidebar({ current }: { current?: string }) {
  const [q, setQ] = useState("");
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    list.current?.querySelector("a.on")?.scrollIntoView({ block: "nearest" });
  }, [current]);
  return (
    <div className="side" ref={list}>
      <input className="filter" placeholder="Filter…" value={q}
        onChange={(e) => {
          setQ(e.target.value);
          if (e.target.value.trim().length >= 2) trackSearch("sidebar", e.target.value, EFFECTS.filter((m) => match(m, e.target.value)).length);
        }}
        aria-label="Filter effects"
      />
      {CATEGORIES.map((c) => {
        const items = byCat(c.id).filter((m) => match(m, q));
        if (!items.length) return null;
        return (
          <div key={c.id}>
            <h4>
              <a href={`/category/${c.id}`}>{c.name}</a>
              <span>{items.length}</span>
            </h4>
            <ul>
              {items.map((m) => (
                <li key={m.slug}>
                  <a href={`/effects/${m.slug}`} className={current === m.slug ? "on" : ""}>
                    {m.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function Cards({ items, theme }: { items: readonly EffectMeta[]; theme: SiteTheme }) {
  return (
    <div className="grid">
      {items.map((m) => (
        <a key={m.slug} className="card" href={`/effects/${m.slug}`}>
          <LiveCard slug={m.slug} values={defaultsFor(m, theme)} />
          <div className="meta">
            <b>
              {m.name}
              {m.flagship && <span className="badge">new</span>}
            </b>
            <p>{m.description}</p>
          </div>
          <span className="card-arrow" aria-hidden="true"><Icon name="right" /></span>
        </a>
      ))}
    </div>
  );
}

function IndexPage({ title, blurb, items, theme, category }: { title: string; blurb: string; items: readonly EffectMeta[]; theme: SiteTheme; category?: string }) {
  return (
    <div className="page-pad catalog-page">
      <div className="crumbs mono">
        <a href="/">Effects</a>
        <span>/</span>
        <span>{title}</span>
      </div>
      <h1 className="page-title">{title}</h1>
      <p className="fx-desc">{blurb}</p>
      <nav className="catalog-nav" aria-label="Effect categories">
        <a href="/effects" aria-current={!category ? "page" : undefined}>All <small>{EFFECTS.length}</small></a>
        {CATEGORIES.map((c) => (
          <a key={c.id} href={`/category/${c.id}`} aria-current={category === c.id ? "page" : undefined}>
            {c.name} <small>{byCat(c.id).length}</small>
          </a>
        ))}
      </nav>
      <Cards items={items} theme={theme} />
    </div>
  );
}

/* --------------------------------------------------------------------- app */
export function App() {
  const route = useRoute();
  const [theme, setTheme] = useSiteTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [inStudio, setInStudio] = useState<boolean | null>(null);
  const current = route.page === "effect" ? route.slug : undefined;

  useLayoutEffect(() => {
    setInStudio(isInsideStudio());
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = !!el.closest("input, textarea, select, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.key === "j" || e.key === "k") && route.page === "effect") {
        const i = current ? ORDER.findIndex((m) => m.slug === current) : -1;
        const n = ORDER.length;
        const next = e.key === "j" ? (i + 1) % n : (i - 1 + n) % n;
        go(`/effects/${ORDER[next].slug}`);
      }
      if (e.key === "t") setTheme(theme === "dark" ? "light" : "dark");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, theme, setTheme, route.page]);

  // Same-page navigation for in-app links, so moving between effects never reloads the page.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest?.("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !isAppPath(url.pathname)) return;
      const curParams = new URLSearchParams(location.search);
      for (const k of ["remotion-studio", "remotion-studio-context"]) {
        if (curParams.has(k) && !url.searchParams.has(k)) {
          url.searchParams.set(k, curParams.get(k)!);
        }
      }
      e.preventDefault();
      go(url.pathname + url.search);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const m = current ? EFFECTS_BY_SLUG[current] : undefined;
    const el = route.page === "element" ? ELEMENT_BY_SLUG[route.slug] : undefined;
    document.title =
      route.page === "elements"
        ? "Remotion Elements · Remotion Effects Library"
        : el
          ? `${el.displayName} · Remotion Elements · Remotion Effects Library`
          : m
            ? `${m.name} · Remotion Effects Library`
            : "Remotion Effects Library";
  }, [current, route]);

  let body: React.ReactNode;
  if (route.page === "elements") {
    body = <ElementsIndexPage />;
  } else if (route.page === "element") {
    const el = ELEMENT_BY_SLUG[route.slug];
    body = el ? <ElementPage key={el.slug} def={el} /> : <div className="page-pad">Unknown element “{route.slug}”.</div>;
  } else if (route.page === "effect") {
    const m = EFFECTS_BY_SLUG[route.slug];
    body = m ? <EffectPage key={m.slug} meta={m} siteTheme={theme} state={route.state} /> : <div className="page-pad">Unknown effect “{route.slug}”.</div>;
  } else if (route.page === "category") {
    const c = CATEGORIES.find((x) => x.id === route.id);
    body = c ? <IndexPage title={c.name} blurb={c.blurb} items={byCat(c.id)} theme={theme} category={c.id} /> : <div className="page-pad">Unknown category.</div>;
  } else if (route.page === "all") {
    body = <IndexPage title="All effects" blurb="Every effect in the library. Hover a card to play it." items={EFFECTS} theme={theme} />;
  } else body = <Landing theme={theme} />;
  const home = route.page === "home";
  const elementsRoute = route.page === "elements" || route.page === "element";

  return (
    <>
      {!(elementsRoute && inStudio === true) && (
        <header className="top">
        <div className="top-left">
          <a className="brand" href="/">
            <span className="mark" />
            <b>Remotion Effects Library</b>
          </a>
          <nav>
            <a href="/effects" className={route.page === "all" || route.page === "effect" ? "on" : ""}>
              Effects
            </a>
            <a href="/elements" className={elementsRoute ? "on" : ""}>
              Elements
            </a>
            <a href={`/category/${CATEGORIES[0].id}`} className={route.page === "category" ? "on" : ""}>
              Families
            </a>
            <a href="/llms-components.txt" target="_blank" rel="noopener noreferrer">
              For agents
            </a>
          </nav>
        </div>
        <span className="spacer" />
        <div className="top-right">
          <button className="search-btn" aria-label="Search effects" onClick={() => setSearchOpen(true)}>
            <Icon name="search" />
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>
          <a className="icon-btn" href="https://github.com/holy-cursor/Remotion-Effects-Library" target="_blank" rel="noopener noreferrer" title="GitHub" aria-label="GitHub">
            <Icon name="github" />
          </a>
          <button className="icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} title="Toggle light/dark (t)" aria-label="Toggle theme">
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>
        </div>
      </header>
      )}
      {home ? (
        <main className="main landing-main">{body}</main>
      ) : elementsRoute ? (
        <main className="main">{body}</main>
      ) : (
        <div className="layout">
          {/* Main first in source order so readers and crawlers reach the page's own content before the
              117-name list; CSS grid areas still draw the list on the left. */}
          <main className="main">{body}</main>
          <Sidebar current={current} />
        </div>
      )}
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <Toaster />
      {MISSING_EXPORTS.length > 0 && <div className="toast">Missing exports: {MISSING_EXPORTS.join(", ")}</div>}
    </>
  );
}
