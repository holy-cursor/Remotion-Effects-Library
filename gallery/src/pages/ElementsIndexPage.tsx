import React, { useCallback, useLayoutEffect, useState } from "react";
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
  ELEMENT_COMPONENTS,
  ELEMENT_DEFS,
  elementSource,
  type ElementDef,
} from "../elements/registry";
import { formatAddLibraryResult, formatInstallResult, type StudioActionStatus } from "../elements/studioStatus";
import { copy, Icon, toast } from "../ui/bits";

const FPS = 30;
/** Frame 66: mid-motion, so every card shows the effect doing its thing. */
const THUMB_FRAME = 66;

function ElementCard({ def, inStudio }: { def: ElementDef; inStudio: boolean | null }) {
  const Component = ELEMENT_COMPONENTS[def.slug];
  const [status, setStatus] = useState<StudioActionStatus>({ kind: "idle" });

  const install = useCallback(async () => {
    setStatus({ kind: "pending" });
    try {
      const payload = buildElementPayload(def);
      setStatus(formatInstallResult(await installInStudio({ payload })));
    } catch (e) {
      setStatus({ kind: "error", msg: e instanceof Error ? e.message : String(e) });
    }
  }, [def]);

  const onDragStart = useCallback(
    (e: React.DragEvent<HTMLElement>) => {
      try {
        const payload = buildElementPayload(def);
        setStudioDragData({ dataTransfer: e.dataTransfer, payload });
      } catch (err) {
        e.preventDefault();
        toast(err instanceof Error ? err.message : "Could not build the Element payload");
      }
    },
    [def],
  );

  return (
    <article className="el-card">
      <a className="el-card-main" href={`/elements/${def.slug}`}>
        <div className="el-thumb">
          {Component ? (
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
          ) : null}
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
            <button className="btn" onClick={() => copy(elementSource(def), "Source copied", "element-source")}>
              <Icon name="copy" /> Copy source
            </button>
          </div>
        </>
      )}
    </article>
  );
}

export function ElementsIndexPage() {
  const [inStudio, setInStudio] = useState<boolean | null>(null);
  const [libStatus, setLibStatus] = useState<StudioActionStatus>({ kind: "idle" });

  // isInsideStudio() reads window.parent / the query string, so check it after mount.
  useLayoutEffect(() => {
    setInStudio(isInsideStudio());
  }, []);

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
            {ELEMENT_DEFS.length} flagship effects packaged as self-contained <code>.element.tsx</code> files for Remotion Elements. Install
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
      <div className="el-grid">
        {ELEMENT_DEFS.map((def) => (
          <ElementCard key={def.slug} def={def} inStudio={inStudio} />
        ))}
      </div>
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
