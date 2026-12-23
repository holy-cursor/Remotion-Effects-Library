import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Thumbnail } from "@remotion/player";
import {
  addElementLibraryToStudio,
  installInStudio,
  isInsideStudio,
  setStudioDragData,
} from "@remotion/studio-protocol";
import {
  buildElementPayload,
  CATEGORY_LABELS,
  ELEMENT_DEFS,
  getCachedElementSource,
  loadElementComponent,
  loadElementSource,
  type ElementDef,
} from "../elements/registry";
import { formatAddLibraryResult, formatInstallResult, type StudioActionStatus } from "../elements/studioStatus";
import { copy, Icon, toast } from "../ui/bits";

const FPS = 30;
/** Frame 66: mid-motion, so every card shows the effect doing its thing. */
const THUMB_FRAME = 66;

function ElementCard({ def, inStudio }: { def: ElementDef; inStudio: boolean | null }) {
  const [Component, setComponent] = useState<React.ComponentType<Record<string, unknown>> | null>(null);
  const [inView, setInView] = useState(false);
  const thumbRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<StudioActionStatus>({ kind: "idle" });

  const preloadSource = useCallback(() => {
    loadElementSource(def).catch(() => {});
  }, [def]);

  // Mount <Thumbnail> only near/inside the viewport; unmount when it leaves so WebGL contexts stay tiny.
  useEffect(() => {
    const el = thumbRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      preloadSource();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        setInView(visible);
        if (visible) preloadSource();
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [preloadSource]);

  useEffect(() => {
    if (!inView) {
      setComponent(null);
      return;
    }
    let alive = true;
    loadElementComponent(def)
      .then((c) => {
        if (alive) setComponent(() => c);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [def, inView]);

  const install = useCallback(async () => {
    setStatus({ kind: "pending" });
    try {
      const source = getCachedElementSource(def.slug) ?? (await loadElementSource(def));
      const payload = buildElementPayload(def, source);
      setStatus(formatInstallResult(await installInStudio({ payload })));
    } catch (e) {
      setStatus({ kind: "error", msg: e instanceof Error ? e.message : String(e) });
    }
  }, [def]);

  // Synchronous drag: build the payload from the cached raw source, never after an await.
  const onDragStart = useCallback(
    (e: React.DragEvent<HTMLElement>) => {
      const source = getCachedElementSource(def.slug);
      if (source === undefined) {
        e.preventDefault();
        loadElementSource(def).catch(() => {});
        toast("Loading source, drag again in a moment");
        return;
      }
      try {
        const payload = buildElementPayload(def, source);
        setStudioDragData({ dataTransfer: e.dataTransfer, payload });
      } catch (err) {
        e.preventDefault();
        toast(err instanceof Error ? err.message : "Could not build the Element payload");
      }
    },
    [def],
  );

  const copySource = useCallback(async () => {
    try {
      const source = getCachedElementSource(def.slug) ?? (await loadElementSource(def));
      copy(source, "Source copied", "element-source");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not load the source");
    }
  }, [def]);

  return (
    <article className="el-card" onPointerEnter={preloadSource} onFocus={preloadSource}>
      <a className="el-card-main" href={`/elements/${def.slug}`}>
        <div className="el-thumb" ref={thumbRef}>
          {inView && Component ? (
            <Thumbnail
              component={Component}
              inputProps={{ ...def.initialProps }}
              compositionWidth={def.dimensions.width}
              compositionHeight={def.dimensions.height}
              durationInFrames={def.durationInFrames}
              fps={FPS}
              frameToDisplay={THUMB_FRAME}
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <div className="el-loading">{inView ? "Loading preview…" : null}</div>
          )}
        </div>
        <div className="el-meta">
          <b>{def.displayName}</b>
          <p>{def.description}</p>
          <div className="el-tags">
            <span className="mono">{CATEGORY_LABELS[def.category] ?? def.category}</span>
            {def.dependencies.length ? (
              def.dependencies.map((d) => (
                <span key={d.name} className="el-dep" title="Dependency installed with the Element">
                  {d.name}
                </span>
              ))
            ) : (
              <span className="el-dep" title="No extra packages">
                no extra packages
              </span>
            )}
          </div>
        </div>
        <span className="card-arrow" aria-hidden="true">
          <Icon name="right" />
        </span>
      </a>
      <div className="el-card-actions">
        <button className="btn primary" onClick={install} disabled={status.kind === "pending"}>
          {status.kind === "pending" ? "Installing…" : "Install in Studio"}
        </button>
        {inStudio === false && (
          <div className="el-drag" draggable onDragStart={onDragStart} title="Drag this Element into Remotion Studio">
            <Icon name="step" /> Drag into Studio
          </div>
        )}
      </div>
      {status.kind === "ok" && (
        <p className="el-status ok" role="status">
          {status.msg}
        </p>
      )}
      {status.kind === "error" && (
        <>
          <p className="el-status err" role="alert">
            {status.msg}
          </p>
          <div className="el-fallback-actions">
            <button
              className="btn"
              onClick={install}
              draggable={inStudio === false}
              onDragStart={inStudio === false ? onDragStart : undefined}
              title={inStudio === false ? "Click to try again or drag into Remotion Studio" : "Try installing again"}
            >
              <Icon name="reset" /> Try again
            </button>
            <button className="btn" onClick={copySource}>
              <Icon name="copy" /> Copy source
            </button>
          </div>
        </>
      )}
    </article>
  );
}

const CATEGORY_ORDER = Object.keys(CATEGORY_LABELS);

export function ElementsIndexPage() {
  const [inStudio, setInStudio] = useState<boolean | null>(null);
  const [libStatus, setLibStatus] = useState<StudioActionStatus>({ kind: "idle" });
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");

  // isInsideStudio() reads window.parent / the query string, so check it after mount.
  useLayoutEffect(() => {
    setInStudio(isInsideStudio());
  }, []);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const def of ELEMENT_DEFS) map[def.category] = (map[def.category] ?? 0) + 1;
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ELEMENT_DEFS.filter((def) => {
      if (category !== "all" && def.category !== category) return false;
      if (!q) return true;
      const haystack = [
        def.displayName,
        def.slug,
        def.description,
        def.category,
        CATEGORY_LABELS[def.category] ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  const addLibrary = useCallback(async () => {
    setLibStatus({ kind: "pending" });
    try {
      const result = await addElementLibraryToStudio({
        url: `${location.origin}/elements`,
        displayName: "Remotion Effects Library",
      });
      setLibStatus(formatAddLibraryResult(result));
    } catch (e) {
      setLibStatus({ kind: "error", msg: e instanceof Error ? e.message : String(e) });
    }
  }, []);

  return (
    <div className="page-pad el-page">
      <div className="crumbs mono">
        {inStudio !== true && (
          <>
            <a href="/">Effects</a>
            <span>/</span>
          </>
        )}
        <span>Remotion Elements</span>
      </div>
      <div className="el-head">
        <div>
          <h1 className="page-title">Remotion Elements</h1>
          <p className="fx-desc">
            {ELEMENT_DEFS.length} effects packaged as self-contained <code>.element.tsx</code> files for Remotion Elements. Install
            them directly into Remotion Studio, drag one onto your timeline, or add the whole library.
          </p>
        </div>
        {inStudio === false && (
          <div className="el-head-actions">
            <button className="btn primary lg" onClick={addLibrary} disabled={libStatus.kind === "pending"}>
              <Icon name="step" /> {libStatus.kind === "pending" ? "Adding…" : "Add library to Studio"}
            </button>
          </div>
        )}
      </div>
      {libStatus.kind === "ok" && (
        <p className="el-status ok" role="status">
          {libStatus.msg}
        </p>
      )}
      {libStatus.kind === "error" && (
        <p className="el-status err" role="alert">
          {libStatus.msg}
        </p>
      )}
      <div className="el-browse">
        <div className="el-search">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${ELEMENT_DEFS.length} elements…`}
            aria-label={`Search ${ELEMENT_DEFS.length} elements`}
            spellCheck={false}
          />
        </div>
        <nav className="catalog-nav" aria-label="Filter elements by category">
          <button
            type="button"
            className={category === "all" ? "on" : ""}
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
          >
            All <small>{ELEMENT_DEFS.length}</small>
          </button>
          {CATEGORY_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className={category === id ? "on" : ""}
              aria-pressed={category === id}
              onClick={() => setCategory(id)}
            >
              {CATEGORY_LABELS[id]} <small>{counts[id] ?? 0}</small>
            </button>
          ))}
        </nav>
      </div>
      {filtered.length === 0 ? (
        <p className="muted el-empty">No Elements match “{query}”.</p>
      ) : (
        <div className="el-grid">
          {filtered.map((def) => (
            <ElementCard key={def.slug} def={def} inStudio={inStudio} />
          ))}
        </div>
      )}
      <section className="el-cli">
        <h2>Install from the command line</h2>
        <p className="muted">Use the Remotion CLI to install any Element straight into a project:</p>
        <div className="code">
          <div className="code-head">
            <span className="mono faint">Terminal</span>
          </div>
          <pre>
            <code>npx remotion elements use https://effects.davidade.xyz/elements/&lt;slug&gt;</code>
          </pre>
        </div>
      </section>
    </div>
  );
}
