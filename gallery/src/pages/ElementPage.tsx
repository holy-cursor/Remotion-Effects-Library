import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import {
  installInStudio,
  isInsideStudio,
  serializeElementPayloadForHtml,
  setStudioDragData,
  type StudioElementPayload,
} from "@remotion/studio-protocol";
import {
  CATEGORY_LABELS,
  buildElementPayload,
  getCachedElementSource,
  loadElementComponent,
  loadElementSource,
  type ElementControl,
  type ElementDef,
} from "../elements/registry";
import { formatInstallResult, type StudioActionStatus } from "../elements/studioStatus";
import { copy, Icon, toast } from "../ui/bits";

const FPS = 30;

function Control({
  ctl,
  value,
  onChange,
}: {
  ctl: ElementControl;
  value: unknown;
  onChange: (key: string, value: unknown) => void;
}) {
  const id = "el-" + ctl.key;
  switch (ctl.kind) {
    case "text":
      return (
        <div className="ctl">
          <label htmlFor={id}>{ctl.label}</label>
          <input id={id} type="text" spellCheck={false} value={String(value ?? "")} onChange={(e) => onChange(ctl.key, e.target.value)} />
        </div>
      );
    case "number": {
      const v = typeof value === "number" ? value : ctl.min;
      const digits = ctl.step < 0.01 ? 3 : ctl.step < 1 ? 2 : 0;
      return (
        <div className="ctl">
          <label htmlFor={id}>
            <span>{ctl.label}</span>
            <span className="val">{v.toFixed(digits)}</span>
          </label>
          <input id={id} type="range" min={ctl.min} max={ctl.max} step={ctl.step} value={v} onChange={(e) => onChange(ctl.key, Number(e.target.value))} />
        </div>
      );
    }
    case "boolean":
      return (
        <div className="ctl">
          <label className="toggle">
            <span>{ctl.label}</span>
            <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(ctl.key, e.target.checked)} />
          </label>
        </div>
      );
    case "color": {
      const v = String(value ?? "");
      const hex = /^#[0-9a-f]{6}$/i.test(v) ? v : "#ffffff";
      return (
        <div className="ctl">
          <label>
            <span>{ctl.label}</span>
            <span className="val">{v || (ctl.optional ? "token" : "—")}</span>
          </label>
          <div className="swatches">
            {ctl.optional && (
              <button
                className={"swatch" + (!v ? " on" : "")}
                title="Use the palette token"
                style={{ background: "repeating-linear-gradient(45deg, var(--line) 0 3px, transparent 3px 6px)" }}
                onClick={() => onChange(ctl.key, "")}
              />
            )}
            <span className={"swatch" + (!ctl.optional && v ? " on" : "")} style={{ background: hex }}>
              <input type="color" value={hex} onChange={(e) => onChange(ctl.key, e.target.value)} aria-label={ctl.label} />
            </span>
          </div>
        </div>
      );
    }
    case "vec2": {
      const arr: [number, number] = Array.isArray(value)
        ? [Number((value as number[])[0] ?? ctl.min), Number((value as number[])[1] ?? ctl.min)]
        : [ctl.min, ctl.min];
      const setAxis = (axis: 0 | 1, next: number) => {
        const out: [number, number] = [arr[0], arr[1]];
        out[axis] = next;
        onChange(ctl.key, out);
      };
      return (
        <div className="ctl">
          <label>
            <span>{ctl.label}</span>
            <span className="val">
              [{arr[0].toFixed(2)}, {arr[1].toFixed(2)}]
            </span>
          </label>
          <input
            type="range"
            min={ctl.min}
            max={ctl.max}
            step={ctl.step}
            value={arr[0]}
            aria-label={`${ctl.label} X`}
            onChange={(e) => setAxis(0, Number(e.target.value))}
          />
          <input
            type="range"
            min={ctl.min}
            max={ctl.max}
            step={ctl.step}
            value={arr[1]}
            aria-label={`${ctl.label} Y`}
            onChange={(e) => setAxis(1, Number(e.target.value))}
          />
        </div>
      );
    }
    case "select": {
      if (ctl.key === "palette") {
        return (
          <div className="ctl">
            <label htmlFor={id}>{ctl.label}</label>
            <select id={id} value={String(value ?? "")} onChange={(e) => onChange(ctl.key, e.target.value)}>
              {ctl.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        );
      }
      if (ctl.options.length <= 3) {
        return (
          <div className="ctl">
            <label>{ctl.label}</label>
            <div className="seg">
              {ctl.options.map((o) => (
                <button key={o.value} className={String(value ?? "") === o.value ? "on" : ""} onClick={() => onChange(ctl.key, o.value)}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        );
      }
      return (
        <div className="ctl">
          <label htmlFor={id}>{ctl.label}</label>
          <select id={id} value={String(value ?? "")} onChange={(e) => onChange(ctl.key, e.target.value)}>
            {ctl.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      );
    }
    default:
      return null;
  }
}

export function ElementPage({ def }: { def: ElementDef }) {
  const [Component, setComponent] = useState<React.ComponentType<Record<string, unknown>> | null>(null);
  const playerRef = useRef<PlayerRef>(null);
  const [values, setValues] = useState<Record<string, unknown>>(() => ({ ...def.initialProps }));
  const [source, setSource] = useState<string>(() => getCachedElementSource(def.slug) ?? "");
  const [inStudio, setInStudio] = useState<boolean | null>(null);
  const [status, setStatus] = useState<StudioActionStatus>({ kind: "idle" });
  const [tab, setTab] = useState<"props" | "source">("props");
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [loop, setLoop] = useState(true);

  // isInsideStudio() reads window.parent / the query string, so check it after mount.
  useLayoutEffect(() => {
    setInStudio(isInsideStudio());
  }, []);

  // Load the component and raw source lazily on mount (both are cached after the first load).
  useEffect(() => {
    let alive = true;
    loadElementComponent(def)
      .then((c) => {
        if (alive) setComponent(() => c);
      })
      .catch(() => {});
    loadElementSource(def)
      .then((s) => {
        if (alive) setSource(s);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [def]);

  // Reset editable state when the slug changes (the page is keyed, but keep this safe).
  const slugRef = useRef(def.slug);
  useEffect(() => {
    if (slugRef.current !== def.slug) {
      slugRef.current = def.slug;
      setValues({ ...def.initialProps });
      setSource(getCachedElementSource(def.slug) ?? "");
      setStatus({ kind: "idle" });
    }
  }, [def]);

  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const onFrame = (e: { detail: { frame: number } }) => setFrame(e.detail.frame);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    p.addEventListener("frameupdate", onFrame);
    p.addEventListener("play", onPlay);
    p.addEventListener("pause", onPause);
    p.addEventListener("ended", onPause);
    return () => {
      p.removeEventListener("frameupdate", onFrame);
      p.removeEventListener("play", onPlay);
      p.removeEventListener("pause", onPause);
      p.removeEventListener("ended", onPause);
    };
  }, [def.slug, Component]);

  const toggle = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    if (p.isPlaying()) p.pause();
    else {
      if (p.getCurrentFrame() >= def.durationInFrames - 1) p.seekTo(0);
      p.play();
    }
  }, [def.durationInFrames]);

  const setValue = useCallback((key: string, value: unknown) => {
    setValues((v) => ({ ...v, [key]: value }));
    setStatus({ kind: "idle" });
  }, []);

  const resetProps = useCallback(() => {
    setValues({ ...def.initialProps });
    setStatus({ kind: "idle" });
  }, [def]);

  const resetSource = useCallback(() => {
    setStatus({ kind: "idle" });
    loadElementSource(def)
      .then(setSource)
      .catch(() => {});
  }, [def]);

  // Live payload validation: any valid source edit flows straight into install, drag and the embedded script.
  const validation = useMemo(() => {
    if (!source) {
      return { payload: null as StudioElementPayload | null, error: null as string | null, serialized: null as string | null, bytes: 0 };
    }
    try {
      const payload: StudioElementPayload = buildElementPayload(def, source, { initialProps: values });
      return { payload, error: null as string | null, serialized: serializeElementPayloadForHtml(payload), bytes: JSON.stringify(payload).length };
    } catch (e) {
      return { payload: null as StudioElementPayload | null, error: e instanceof Error ? e.message : String(e), serialized: null as string | null, bytes: 0 };
    }
  }, [def, source, values]);

  // Keep exactly one payload <script> in document.head so hydrated prerendered pages never duplicate it.
  useEffect(() => {
    const selector = 'script[type="application/vnd.remotion.element+json"]';
    const existing = document.head.querySelector<HTMLScriptElement>(selector);
    if (validation.serialized) {
      const script = existing ?? document.createElement("script");
      script.type = "application/vnd.remotion.element+json";
      script.textContent = validation.serialized;
      if (!existing) document.head.appendChild(script);
    } else if (existing) {
      existing.remove();
    }
  }, [validation.serialized]);

  useEffect(() => {
    return () => {
      document.head.querySelector('script[type="application/vnd.remotion.element+json"]')?.remove();
    };
  }, []);

  const install = useCallback(async () => {
    if (!validation.payload) return;
    setStatus({ kind: "pending" });
    try {
      setStatus(formatInstallResult(await installInStudio({ payload: validation.payload })));
    } catch (e) {
      setStatus({ kind: "error", msg: e instanceof Error ? e.message : String(e) });
    }
  }, [validation.payload]);

  const onDragStart = useCallback(
    (e: React.DragEvent<HTMLElement>) => {
      if (!validation.payload) {
        e.preventDefault();
        toast(validation.error ?? "Fix the source before dragging");
        return;
      }
      setStudioDragData({ dataTransfer: e.dataTransfer, payload: validation.payload });
    },
    [validation],
  );

  const cli = `npx remotion elements use https://effects.davidade.xyz/elements/${def.slug}`;
  const ownControls = def.controls.filter((c) => !["palette", "theme", "accent", "fontFamily", "background", "scale", "speed", "delay", "grain", "grid"].includes(c.key));
  const themeControls = def.controls.filter((c) => ["palette", "theme", "accent", "fontFamily", "background", "scale", "speed", "delay", "grain", "grid"].includes(c.key));

  const pct = (frame / Math.max(1, def.durationInFrames - 1)) * 100;

  return (
    <div className="page-pad el-page">
      <div className="crumbs mono">
        <a href="/elements">Remotion Elements</a>
        <span>/</span>
        <span>{def.displayName}</span>
      </div>
      <div className="el-head">
        <div>
          <h1 className="page-title">{def.displayName}</h1>
          <p className="fx-desc">
            {def.description} <span className="faint">· {CATEGORY_LABELS[def.category] ?? def.category} · {def.dimensions.width}×{def.dimensions.height} · {def.durationInFrames} frames @ {FPS} fps</span>
          </p>
        </div>
        {inStudio !== true && (
          <div className="el-head-actions">
            <a className="btn" href={`/effects/${def.effectSlug}`}>
              View original effect
            </a>
          </div>
        )}
      </div>

      <div className="el-layout">
        <div className="el-main">
          <div className="plate">
            <div className="stage-wrap">
              <span className="crop tl" />
              <span className="crop tr" />
              <span className="crop bl" />
              <span className="crop br" />
              <div className="stage">
                {Component ? (
                  <Player
                    ref={playerRef}
                    component={Component}
                    inputProps={{ ...values }}
                    durationInFrames={def.durationInFrames}
                    fps={FPS}
                    compositionWidth={def.dimensions.width}
                    compositionHeight={def.dimensions.height}
                    style={{ width: "100%", height: "100%" }}
                    autoPlay
                    loop={loop}
                    controls={false}
                    clickToPlay={false}
                    acknowledgeRemotionLicense
                  />
                ) : (
                  <div className="el-loading">Loading preview…</div>
                )}
              </div>
            </div>
            <div className="transport">
              <button className="play" onClick={toggle} aria-label={playing ? "Pause" : "Play"} title="Play / pause">
                <Icon name={playing ? "pause" : "play"} fill />
              </button>
              <button
                className="icon-btn"
                style={loop ? { color: "var(--accent)", borderColor: "var(--accent)" } : undefined}
                onClick={() => setLoop((l) => !l)}
                title="Loop"
                aria-pressed={loop}
              >
                <Icon name="loop" />
              </button>
              <div className="scrub">
                <div className="track" />
                <div className="fill" style={{ width: pct + "%" }} />
                <div className="thumb" style={{ left: pct + "%" }} />
                <div className="ruler" aria-hidden>
                  {Array.from({ length: 9 }, (_, i) => (
                    <span key={i} style={{ left: (i / 8) * 100 + "%" }}>
                      {i % 2 === 0 ? `${((i / 8) * (def.durationInFrames / FPS)).toFixed(1)}s` : ""}
                    </span>
                  ))}
                </div>
                <input
                  type="range"
                  min={0}
                  max={def.durationInFrames - 1}
                  step={1}
                  value={frame}
                  aria-label="Scrub timeline"
                  onChange={(e) => {
                    const p = playerRef.current;
                    if (!p) return;
                    p.pause();
                    p.seekTo(Number(e.target.value));
                  }}
                />
              </div>
              <div className="readout">
                <b>{(frame / FPS).toFixed(2)}s</b> / {(def.durationInFrames / FPS).toFixed(2)}s · f <b>{frame}</b>
              </div>
            </div>
          </div>

          <section className="el-actions" aria-label="Use this Element">
            <div className="el-action-row">
              <button className="btn primary" onClick={install} disabled={!validation.payload || status.kind === "pending"}>
                <Icon name="step" /> {status.kind === "pending" ? "Installing…" : "Install in Studio"}
              </button>
              {inStudio === false && (
                <div className="el-drag" draggable onDragStart={onDragStart} title="Drag this Element into Remotion Studio">
                  <Icon name="step" /> Drag into Studio
                </div>
              )}
              <span className="el-deps">
                {def.dependencies.length ? (
                  <>
                    installs:{" "}
                    {def.dependencies.map((d) => (
                      <code key={d.name}>
                        {d.name}
                        {d.version ? `@${d.version}` : ""}
                      </code>
                    ))}
                  </>
                ) : (
                  "no extra packages"
                )}
              </span>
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
                    disabled={!validation.payload}
                    draggable={inStudio === false && Boolean(validation.payload)}
                    onDragStart={inStudio === false ? onDragStart : undefined}
                    title={inStudio === false ? "Click to try again or drag into Remotion Studio" : "Try installing again"}
                  >
                    <Icon name="reset" /> Try again
                  </button>
                  <button className="btn" onClick={() => copy(source, "Source copied", "element-source")}>
                    <Icon name="copy" /> Copy source
                  </button>
                </div>
              </>
            )}
            <div className="code el-cli-code">
              <div className="code-head">
                <span className="mono faint">CLI install</span>
                <span className="spacer" />
                <button className="btn" onClick={() => copy(cli, "Command copied", "element-cli")}>
                  <Icon name="copy" /> Copy
                </button>
              </div>
              <pre>
                <code>{cli}</code>
              </pre>
            </div>
          </section>

          <section className="doc-tabs">
            <div className="tabs" role="tablist" aria-label="Element editor">
              <button role="tab" aria-selected={tab === "props"} className={tab === "props" ? "on" : ""} onClick={() => setTab("props")}>
                Initial props
              </button>
              <button role="tab" aria-selected={tab === "source"} className={tab === "source" ? "on" : ""} onClick={() => setTab("source")}>
                Source · {def.sourceFile}
              </button>
            </div>
            <div className="doc-body" role="tabpanel">
              {tab === "props" && (
                <div className="code el-json">
                  <div className="code-head">
                    <span className="mono faint">initialProps</span>
                    <span className="spacer" />
                    <button className="btn" onClick={resetProps} title="Reset initial props to defaults">
                      <Icon name="reset" /> Reset props
                    </button>
                  </div>
                  <pre>
                    <code>{JSON.stringify(values, null, 2)}</code>
                  </pre>
                </div>
              )}
              {tab === "source" && (
                <div className="code el-source-editor">
                  <div className="code-head">
                    <span className="mono faint">{def.sourceFile}</span>
                    <span className="spacer" />
                    <button className="btn" onClick={() => copy(source, "Source copied", "element-source")} title="Copy the .element.tsx source">
                      <Icon name="copy" /> Copy source
                    </button>
                    <button className="btn" onClick={resetSource} title="Restore the original .element.tsx source">
                      <Icon name="reset" /> Reset source
                    </button>
                  </div>
                  <textarea
                    spellCheck={false}
                    value={source}
                    onChange={(e) => {
                      setSource(e.target.value);
                      setStatus({ kind: "idle" });
                    }}
                    aria-label="Element source code"
                  />
                  <div className={"el-validate " + (validation.error ? "err" : "ok")} role="status">
                    {validation.error
                      ? `Invalid payload: ${validation.error}`
                      : `Valid Element payload · ${source.length.toLocaleString()} source chars · ${validation.bytes.toLocaleString()} payload chars · Edits apply to Install, Drag, and embedded payload`}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="panel el-panel" aria-label="Customize initial props">
          <div className="panel-head">
            <b>Customize</b>
            <button className="icon-btn" title="Reset initial props" onClick={resetProps}>
              <Icon name="reset" />
            </button>
          </div>
          <details className="group" open>
            <summary>Content and timing</summary>
            {ownControls.map((c) => (
              <Control key={c.key} ctl={c} value={values[c.key]} onChange={setValue} />
            ))}
          </details>
          {themeControls.length > 0 && (
            <details className="group" open>
              <summary>Theme and stage</summary>
              {themeControls.map((c) => (
                <Control key={c.key} ctl={c} value={values[c.key]} onChange={setValue} />
              ))}
            </details>
          )}
        </aside>
      </div>
    </div>
  );
}
