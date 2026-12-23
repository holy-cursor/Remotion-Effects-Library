// Deterministic generator for the 111 Remotion Elements that complement the 6 audited
// flagship Elements. Reads the original root effects verbatim, strips module syntax with
// the TypeScript compiler API, inlines the shared helpers each effect calls, and appends a
// self-contained wrapper that mirrors the gallery's preview bindings.
//
// Run from gallery/:  npm run generate:elements
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { EFFECTS } from "../../meta/effects";
import { STYLE_PRESETS } from "../../core/tokens";
import type { EffectMeta, PropSpec } from "../../meta/schema";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const outDir = path.resolve(here, "../src/elements/sources");
const catalogOut = path.resolve(here, "../src/elements/catalog.generated.ts");

const MIT = "// Remotion Effects Library by Saint (David Adeyemi) · https://effects.davidade.xyz · MIT License";

const PRESERVED_SLUGS = new Set([
  "scramble",
  "roll-counter",
  "compression-ring",
  "text-light-sweep",
  "molten-metal",
  "logo-landing",
]);

// Saint removed these from the installable Elements library. Keep the original effects intact.
const EXCLUDED_SLUGS = new Set([
  "accordion", "failure-route", "perspective-grid", "split-logo",
  "form-flip", "token-pot-fill", "delivery-status", "trail-echo",
  "grid-ripple", "path-follow", "checker-fold",
]);

const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf8").replace(/\r\n/g, "\n");

/* ------------------------------------------------------------ module stripping */

const stripHeader = (source: string) =>
  source.replace(/^\/\/ Remotion Effects Library by Saint[^\n]*\n/, "");

type StripOptions = { removeDeclarations?: string[] };

/** Remove imports, `export` modifiers and top-level declarations named in `options`. */
function stripModule(raw: string, options: StripOptions = {}): string {
  const source = raw.replace(/\r\n/g, "\n");
  const sf = ts.createSourceFile("module.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const edits: { start: number; end: number }[] = [];
  const removeNames = new Set(options.removeDeclarations ?? []);

  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node)) {
      edits.push({ start: node.getFullStart(), end: node.getEnd() });
      return;
    }
    if (ts.isExportDeclaration(node)) {
      edits.push({ start: node.getFullStart(), end: node.getEnd() });
      return;
    }
    if (ts.isExportAssignment(node)) {
      throw new Error("Unexpected export default/export = in module");
    }
    if (ts.isVariableStatement(node) && removeNames.size > 0) {
      const names = node.declarationList.declarations.map((d) =>
        ts.isIdentifier(d.name) ? d.name.text : "",
      );
      if (names.some((n) => removeNames.has(n))) {
        edits.push({ start: node.getFullStart(), end: node.getEnd() });
        return;
      }
    }
    if (ts.isFunctionDeclaration(node) && node.name && removeNames.has(node.name.text)) {
      edits.push({ start: node.getFullStart(), end: node.getEnd() });
      return;
    }
    const mods = ts.canHaveModifiers(node) ? ts.getModifiers(node) : undefined;
    const exp = mods?.find((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (exp) {
      let end = exp.getEnd();
      while (source[end] === " " || source[end] === "\t") end++;
      edits.push({ start: exp.getStart(sf), end });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);

  edits.sort((a, b) => b.start - a.start);
  let out = source;
  for (const e of edits) out = out.slice(0, e.start) + out.slice(e.end);
  return stripHeader(out).replace(/\n{3,}/g, "\n\n").trim();
}

/** Extract named top-level declarations verbatim from a source file. */
function extractDeclarations(raw: string, names: string[]): string {
  const source = raw.replace(/\r\n/g, "\n");
  const sf = ts.createSourceFile("module.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const wanted = new Set(names);
  const chunks: string[] = [];
  for (const stmt of sf.statements) {
    let hit = false;
    if (ts.isVariableStatement(stmt)) {
      hit = stmt.declarationList.declarations.some(
        (d) => ts.isIdentifier(d.name) && wanted.has(d.name.text),
      );
    } else if (ts.isFunctionDeclaration(stmt) && stmt.name) {
      hit = wanted.has(stmt.name.text);
    } else if (ts.isTypeAliasDeclaration(stmt) || ts.isInterfaceDeclaration(stmt)) {
      hit = wanted.has(stmt.name.text);
    }
    if (hit) chunks.push(source.slice(stmt.getFullStart(), stmt.getEnd()).trim());
  }
  return stripModule(chunks.join("\n\n"));
}

const tokensSrc = read("core/tokens.ts");
const motionSrc = read("core/motion.ts");
const effectSrc = read("core/effect.tsx");
const completionCoreSrc = read("CompletionCore.tsx");
const cornerPeelSrc = read("CornerPeel.tsx");
const solidExtrudeSrc = read("SolidExtrude.tsx");
const completeOptionalSrc = read("CompleteOptional.tsx");

const tokensMod = stripModule(tokensSrc);
const motionFull = stripModule(motionSrc);
const motionNoPhase = stripModule(motionSrc, { removeDeclarations: ["phase"] });
const motionNoPhaseLerp = stripModule(motionSrc, { removeDeclarations: ["phase", "lerp"] });
const effectMod = stripModule(effectSrc);
const completionCoreMod = stripModule(completionCoreSrc);
const cornerPeelMod = stripModule(cornerPeelSrc);
const solidExtrudeMod = stripModule(solidExtrudeSrc);

// dither helpers (zero npm deps)
const blueNoiseMod = stripModule(read("dither/blue-noise.ts"));
const colorMod = stripModule(read("dither/color.ts"));
const auroraShaderMod = stripModule(read("dither/aurora-shader.ts"));
const worldLandMod = stripModule(read("dither/world-land.ts"));
const matricesMod = stripModule(read("dither/matrices.ts"));
const matricesForGlobeMod = matricesMod
  .replace("const wrap =", "const matrixWrap =")
  .replace(/\bwrap\(/g, "matrixWrap(");

const candlePartMod = extractDeclarations(completeOptionalSrc, ["GeometryCandle", "candles", "CandleGeometry"]);
const blurPartMod = extractDeclarations(completeOptionalSrc, ["BlurSample", "CameraMotionBlur"]);

/* -------------------------------------------------------------- font detection */

// Effects that draw no text: no Inter Tight dependency (matches the brief's list).
const NO_FONT = new Set([
  "logo-landing",
  "dither-aurora",
  "dither-globe",
  "glowing-trace",
  "orbit",
  "shape-transform",
  "moving-blobs",
  "ambient-particles",
  "rising-mist",
  "warp-dots",
  "perspective-grid",
  "halftone-arc",
  "grain-field",
  "sweep-grid",
  "pixel-field",
  "pixel-logo",
  "camera-motion-blur",
  "candle-geometry",
  // Geometric / glyph-only demos with no text.
  "paper-flip",
  "dock",
  "halftone-stairs",
  "segment-fill",
]);

/* -------------------------------------------------------------- special metadata */

type ExtraProp = {
  key: string;
  type: "string" | "json";
  default: unknown;
  control: boolean;
  label?: string;
};

const FISHEYE_LABELS = ["Brand", "Motion", "Launch", "Product", "Social", "Story", "System"];

function extraPropsFor(meta: EffectMeta): ExtraProp[] {
  const extras: ExtraProp[] = [];
  const hasTextProp = "text" in meta.props;
  switch (meta.slug) {
    case "corner-peel":
      extras.push({ key: "label", type: "string", default: "Corner Peel", control: true });
      break;
    case "tracking-reveal":
      extras.push({ key: "text", type: "string", default: "Tracking", control: true });
      break;
    case "dot-drift":
      extras.push({ key: "text", type: "string", default: "Dot Drift", control: true });
      break;
    case "extrude":
      extras.push({ key: "text", type: "string", default: "DEPTH", control: true });
      break;
    case "fisheye-picker":
      extras.push({ key: "labels", type: "json", default: FISHEYE_LABELS, control: false });
      break;
    default:
      break;
  }
  if (meta.kind === "wrapper" && !["orbit", "paper-flip", "corner-peel", "dock", "tracking-reveal", "dot-drift"].includes(meta.slug)) {
    const small = meta.file === "AdditionalEffects.tsx";
    if (!hasTextProp) {
      extras.push({ key: "cardTitle", type: "string", default: small ? "Motion" : "Launch day", control: true });
      extras.push({ key: "cardKicker", type: "string", default: "Motion", control: true });
    }
  }
  return extras;
}

/* ------------------------------------------------------------------ dependencies */

type Dep = { name: string; version: string | null };

function dependenciesFor(meta: EffectMeta, hasFont: boolean): Dep[] {
  if (meta.slug === "candle-geometry") {
    return [
      { name: "three", version: "0.187.0" },
      { name: "@types/three", version: "0.187.0" },
    ];
  }
  if (meta.slug === "camera-motion-blur") {
    return [{ name: "@remotion/motion-blur", version: null }];
  }
  const deps: Dep[] = [];
  if (hasFont) deps.push({ name: "@fontsource-variable/inter-tight", version: "5.3.0" });
  return deps;
}

/* ------------------------------------------------------------- initial props */

function buildInitialProps(meta: EffectMeta, hasFont: boolean, extras: ExtraProp[]): Record<string, unknown> {
  const props: Record<string, unknown> = {};
  for (const e of extras) props[e.key] = e.default;
  for (const [key, spec] of Object.entries(meta.props)) {
    if (key === "progress" || key === "format") continue;
    if (spec.kind === "node") continue;
    if (spec.kind === "json") {
      if (spec.default !== undefined) props[key] = spec.default;
      continue;
    }
    if (spec.kind === "color" && spec.default === undefined) {
      props[key] = "";
      continue;
    }
    if (spec.control === false) continue;
    if (spec.default !== undefined) props[key] = spec.default;
  }
  if (meta.slug === "glowing-trace") props.width = "86%";
  if (meta.sharedProps) {
    props.palette = "saint-orange";
    props.theme = "dark";
    if (hasFont) props.fontFamily = "sans";
    props.background = "canvas";
    props.grid = true;
    props.grain = 0;
    props.scale = 1;
    props.speed = 1;
    props.delay = 0;
    props.accent = "";
  } else {
    // extrude / shape-transform: stage defaults matching bindings.tsx
    props.palette = "saint-orange";
    props.theme = "dark";
    if (hasFont) props.fontFamily = "sans";
    props.accent = "";
    props.background = "canvas";
    props.grid = true;
    props.grain = 0;
    props.scale = 1;
    props.speed = 1;
    props.delay = 0;
  }
  return props;
}

/* -------------------------------------------------------------------- controls */

type Control =
  | { key: string; kind: "text"; label: string }
  | { key: string; kind: "number"; label: string; min: number; max: number; step: number }
  | { key: string; kind: "boolean"; label: string }
  | { key: string; kind: "color"; label: string; optional?: boolean }
  | { key: string; kind: "select"; label: string; options: { value: string; label: string }[] }
  | { key: string; kind: "vec2"; label: string; min: number; max: number; step: number };

const PALETTE_OPTIONS = [
  { value: "saint-orange", label: "Saint Orange" },
  { value: "graphite", label: "Graphite" },
  { value: "editorial", label: "Editorial" },
  { value: "indigo-signal", label: "Indigo Signal" },
  { value: "monochrome", label: "Monochrome" },
  { value: "ember", label: "Late Ember" },
];

function sharedControls(hasFont: boolean): Control[] {
  const out: Control[] = [];
  if (hasFont) {
    out.push({
      key: "fontFamily",
      kind: "select",
      label: "fontFamily",
      options: [
        { value: "sans", label: "Inter Tight" },
        { value: "grotesk", label: "Space Grotesk" },
        { value: "serif", label: "Instrument Serif" },
        { value: "display", label: "Fraunces" },
        { value: "mono", label: "JetBrains Mono" },
        { value: "system", label: "System UI" },
      ],
    });
  }
  out.push(
    {
      key: "theme",
      kind: "select",
      label: "theme",
      options: [
        { value: "dark", label: "dark" },
        { value: "light", label: "light" },
      ],
    },
    { key: "palette", kind: "select", label: "palette", options: PALETTE_OPTIONS },
    { key: "accent", kind: "color", label: "accent", optional: true },
    {
      key: "background",
      kind: "select",
      label: "background",
      options: [
        { value: "canvas", label: "canvas" },
        { value: "surface", label: "surface" },
        { value: "none", label: "none" },
      ],
    },
    { key: "scale", kind: "number", label: "scale", min: 0.5, max: 2, step: 0.01 },
    { key: "speed", kind: "number", label: "speed", min: 0.25, max: 2, step: 0.01 },
    { key: "delay", kind: "number", label: "delay", min: 0, max: 0.9, step: 0.01 },
    { key: "grain", kind: "number", label: "grain", min: 0, max: 1, step: 0.01 },
    { key: "grid", kind: "boolean", label: "grid" },
  );
  return out;
}

function controlsFor(meta: EffectMeta, hasFont: boolean, extras: ExtraProp[]): Control[] {
  const out: Control[] = [];
  for (const e of extras) {
    if (e.control) out.push({ key: e.key, kind: "text", label: e.key });
  }
  for (const [key, spec] of Object.entries(meta.props)) {
    if (key === "progress" || key === "format") continue;
    if (spec.control === false) continue;
    if (spec.kind === "node" || spec.kind === "json") continue;
    switch (spec.kind) {
      case "number":
        out.push({ key, kind: "number", label: key, min: spec.min, max: spec.max, step: spec.step });
        break;
      case "boolean":
        out.push({ key, kind: "boolean", label: key });
        break;
      case "text":
      case "string":
        out.push({ key, kind: "text", label: key });
        break;
      case "color":
        out.push({ key, kind: "color", label: key, ...(spec.default === undefined ? { optional: true } : {}) });
        break;
      case "select":
        out.push({
          key,
          kind: "select",
          label: key,
          options: spec.options.map((o: string) => ({ value: o, label: o })),
        });
        break;
      case "vec2":
        out.push({ key, kind: "vec2", label: key, min: spec.min, max: spec.max, step: spec.step });
        break;
    }
  }
  out.push(...sharedControls(hasFont));
  return out;
}

/* --------------------------------------------------------------- wrapper helpers */

const WRAPPER_HELPERS = `
/* ---- inlined from gallery/src/preview/bindings.tsx: demo helpers (verbatim) ---- */
type ElementValues = Record<string, unknown>;

function Glyph({ kind = 0, size = 64, color }: { kind?: number; size?: number; color: string }) {
  const d = [
    "M50 6L94 50 50 94 6 50Z",
    "M38 8H62V38H92V62H62V92H38V62H8V38H38Z",
    "M50 8L93 88H7Z",
    "M50 8a42 42 0 1 0 0.01 0Z",
  ][kind % 4];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <path d={d} fill={color} />
    </svg>
  );
}

function DemoCard({ roles, title = "Launch day", kicker = "Motion", w = 380, h = 214, glyph = 0 }: { roles: Roles; title?: string; kicker?: string; w?: number; h?: number; glyph?: number }) {
  const hi = mix(roles.accent, "#ffffff", 0.22);
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: 22,
        position: "relative",
        overflow: "hidden",
        background: \`linear-gradient(140deg, \${hi}, \${roles.accent} 48%, \${mix(roles.accent, roles.secondary, 0.55)})\`,
        color: roles.onAccent,
        boxShadow: \`0 1px 0 \${alpha("#ffffff", 0.35)} inset, 0 24px 48px -18px \${alpha(roles.shadow, 0.45)}\`,
        fontFamily: FONTS.sans,
      }}
    >
      <div style={{ position: "absolute", right: -40, top: -50, opacity: 0.18 }}>
        <Glyph kind={3} size={h * 1.25} color={roles.onAccent} />
      </div>
      <div style={{ position: "absolute", left: 22, top: 18, font: \`500 11px \${FONTS.mono}\`, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.85 }}>
        {kicker}
      </div>
      <div style={{ position: "absolute", right: 22, top: 18 }}>
        <Glyph kind={glyph} size={Math.round(h * 0.16)} color={roles.onAccent} />
      </div>
      <div style={{ position: "absolute", left: 22, bottom: 16, fontSize: Math.round(h * 0.25), fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 0.95 }}>
        {title}
      </div>
    </div>
  );
}

function Ball({ c, s }: { c: string; s: number }) {
  return <div style={{ width: s, height: s, borderRadius: "50%", background: \`radial-gradient(circle at 30% 26%, #ffffffcc, \${c} 55%, \${mix(c, "#000000", 0.25)})\` }} />;
}

/** Themed backdrop drawn by the gallery (used when the effect itself must stay transparent). */
function ThemedStage({ values, children, align = "center" }: { values: ElementValues; children: React.ReactNode; align?: "center" | "stretch" }) {
  const bg = values.background as string | undefined;
  const fx = useEffectProps({
    progress: 0,
    theme: values.theme as ThemeMode,
    palette: values.palette as PaletteId,
    accent: (values.accent as string) || undefined,
    background: !bg || bg === "none" ? "canvas" : bg,
    grid: values.grid as boolean,
    grain: typeof values.grain === "number" ? values.grain : 0,
    scale: typeof values.scale === "number" ? values.scale : 1,
  });
  return (
    <EffectStage fx={fx} align={align}>
      {children}
    </EffectStage>
  );
}

const galleryTextStyle = (roles: Roles, text = ""): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  fontSize: Math.min(88, Math.floor(1050 / Math.max(1, text.length))),
  fontWeight: 700,
  letterSpacing: "-0.045em",
  lineHeight: 1,
  color: roles.ink,
});
`;

/* ------------------------------------------------------------------- type maps */

function tsTypeForProp(key: string, spec: PropSpec, extra?: ExtraProp): string {
  if (extra) {
    if (extra.type === "json") return "string[]";
    return "string";
  }
  switch (spec.kind) {
    case "node":
      return spec.type;
    case "json":
      if (key === "format") return "(value: number) => string";
      return spec.type;
    case "vec2":
      return "[number, number]";
    case "select":
      return spec.options && spec.options.length ? spec.options.map((o) => JSON.stringify(o)).join(" | ") : "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    case "color":
    case "text":
    case "string":
      return spec.type && spec.type !== "string" ? spec.type : "string";
    default:
      return "string";
  }
}

function literal(value: unknown): string {
  return JSON.stringify(value);
}

/* ---------------------------------------------------------------- JSX builders */

type Ctx = { meta: EffectMeta; hasFont: boolean; extras: ExtraProp[] };

function sharedPassList(meta: EffectMeta, opts: { compact?: boolean } = {}): string[] {
  if (!meta.sharedProps) return [];
  const list = [
    "progress={progress}",
    "theme={theme}",
    "palette={palette}",
    "accent={accent || undefined}",
    "fontFamily={fontFamily}",
    "background={background}",
    "grid={grid}",
    "grain={grain}",
    "scale={scale}",
    "speed={speed}",
    "delay={delay}",
  ];
  if (opts.compact) {
    return [
      "progress={progress}",
      "theme={theme}",
      "palette={palette}",
      "accent={accent || undefined}",
      "fontFamily={fontFamily}",
      "background=\"none\"",
      "grid={false}",
      "grain={0}",
      "scale={scale}",
      "speed={speed}",
      "delay={delay}",
    ];
  }
  return list;
}

function ownPassList(meta: EffectMeta, skip: string[] = []): string[] {
  const out: string[] = [];
  for (const [key, spec] of Object.entries(meta.props)) {
    if (key === "progress" || skip.includes(key)) continue;
    if (key === "format") {
      out.push("format={format}");
      continue;
    }
    if (spec.kind === "color") {
      out.push(`${key}={${key} || undefined}`);
    } else {
      out.push(`${key}={${key}}`);
    }
  }
  return out;
}

function propDefaultExpr(meta: EffectMeta, key: string, spec: PropSpec, initial: Record<string, unknown>): string {
  if (spec.kind === "node") return key;
  if (spec.kind === "json") {
    if (key in initial) {
      return `${key} = ${literal(initial[key])}`;
    }
    return key;
  }
  if (key in initial) {
    const v = initial[key];
    if (typeof v === "string") return `${key} = ${JSON.stringify(v)}`;
    return `${key} = ${literal(v)}`;
  }
  if (spec.kind === "color") return `${key} = ""`;
  return key;
}

/* ------------------------------------------------------------------ source build */

type Bundle = { modules: string[]; imports: string[] };

function bundleFor(meta: EffectMeta, hasFont: boolean): Bundle {
  const file = meta.file;
  const core = [tokensMod, motionFull, effectMod];
  const modules: string[] = [];
  const imports: string[] = [];

  const header = (label: string, source: string) =>
    `/* ---- inlined from ${label} (verbatim) ---- */\n\n${source}\n`;

  const addCore = (motion: string) => {
    modules.push(header("core/tokens.ts", tokensMod));
    modules.push(header("core/motion.ts", motion));
    modules.push(header("core/effect.tsx", effectMod));
  };

  switch (file) {
    case "ReviewEffects.tsx":
    case "MoreEffects.tsx": {
      addCore(motionFull);
      modules.push(header(file, stripModule(read(file))));
      break;
    }
    case "AdditionalEffects.tsx": {
      addCore(motionFull);
      modules.push(header("CornerPeel.tsx", cornerPeelMod));
      modules.push(header(file, stripModule(read(file))));
      break;
    }
    case "InventoryEffects.tsx": {
      addCore(motionNoPhaseLerp);
      modules.push(header(file, stripModule(read(file))));
      break;
    }
    case "CompleteData.tsx":
    case "CompleteWorkflow.tsx":
    case "CompleteAtmosphere.tsx":
    case "CompleteDepth.tsx":
    case "CompleteInterface.tsx":
    case "CompleteTransitions.tsx":
    case "CompleteTypography.tsx": {
      addCore(motionNoPhase);
      modules.push(header("CompletionCore.tsx", completionCoreMod));
      modules.push(header(file, stripModule(read(file))));
      break;
    }
    case "CompleteOptional.tsx": {
      addCore(motionNoPhase);
      modules.push(header("CompletionCore.tsx", completionCoreMod));
      if (meta.slug === "candle-geometry") {
        imports.push('import * as THREE from "three";');
        modules.push(header("CompleteOptional.tsx: CandleGeometry (verbatim)", candlePartMod));
      } else {
        imports.push('import { CameraMotionBlur as RemotionCameraMotionBlur } from "@remotion/motion-blur";');
        imports.push('import { Freeze, useCurrentFrame, useVideoConfig } from "remotion";');
        modules.push(header("CompleteOptional.tsx: BlurSample, CameraMotionBlur (verbatim)", blurPartMod));
      }
      break;
    }
    case "DitherAurora.tsx": {
      addCore(motionFull);
      modules.push(header("dither/blue-noise.ts", blueNoiseMod));
      modules.push(header("dither/matrices.ts", matricesMod));
      modules.push(header("dither/color.ts", colorMod));
      modules.push(header("dither/aurora-shader.ts", auroraShaderMod));
      modules.push(header(file, stripModule(read(file))));
      break;
    }
    case "DitherGlobe.tsx": {
      addCore(motionFull);
      modules.push(header("dither/world-land.ts", worldLandMod));
      modules.push(header("dither/blue-noise.ts", blueNoiseMod));
      modules.push(header("dither/matrices.ts", matricesForGlobeMod));
      modules.push(header("dither/color.ts", colorMod));
      modules.push(header(file, stripModule(read(file))));
      break;
    }
    case "Extrude.tsx": {
      addCore(motionFull);
      modules.push(header("SolidExtrude.tsx", solidExtrudeMod));
      modules.push(header(file, stripModule(read(file))));
      break;
    }
    case "ShapeTransform.tsx":
    case "CornerPeel.tsx": {
      addCore(motionFull);
      modules.push(header(file, stripModule(read(file))));
      break;
    }
    default:
      throw new Error(`No bundle rule for ${file}`);
  }

  const fixedImports = [
    'import React, { createContext, useContext, useId, useLayoutEffect, useMemo, useRef } from "react";',
    meta.slug === "camera-motion-blur"
      ? "// remotion hooks are imported above alongside Freeze for the temporal sampler"
      : 'import { useCurrentFrame, useVideoConfig } from "remotion";',
  ];
  // Fix the camera-motion-blur remotion import (avoid duplicate import statements).
  let standardImports: string[];
  if (meta.slug === "camera-motion-blur") {
    standardImports = [
      'import React, { createContext, useContext, useId, useLayoutEffect, useMemo, useRef } from "react";',
      'import { Freeze, useCurrentFrame, useVideoConfig } from "remotion";',
    ];
  } else {
    standardImports = [
      'import React, { createContext, useContext, useId, useLayoutEffect, useMemo, useRef } from "react";',
      'import { useCurrentFrame, useVideoConfig } from "remotion";',
    ];
  }
  if (hasFont) standardImports.push('import "@fontsource-variable/inter-tight";');
  for (const imp of imports) {
    if (meta.slug === "camera-motion-blur" && imp.startsWith("import { Freeze")) continue;
    standardImports.push(imp);
  }
  void fixedImports;
  return { modules, imports: standardImports };
}

/* ---------------------------------------------------------------- wrapper build */

function buildWrapper(meta: EffectMeta, hasFont: boolean, extras: ExtraProp[], initial: Record<string, unknown>): string {
  const slug = meta.slug;
  const componentName = meta.exportName;
  const elementName =
    slug
      .split("-")
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join("") + "Element";

  const isSmallWrapper = meta.kind === "wrapper" && meta.file === "AdditionalEffects.tsx";
  const isStandardWrapper =
    meta.kind === "wrapper" &&
    !isSmallWrapper &&
    !["corner-peel", "paper-flip", "orbit", "tracking-reveal", "dock", "dot-drift"].includes(slug);

  const propEntries = Object.entries(meta.props).filter(([key]) => key !== "progress");
  const extraKeys = new Set(extras.map((e) => e.key));

  // ---- props type
  const typeLines: string[] = [];
  for (const e of extras) {
    if (e.type === "json") typeLines.push(`  ${e.key}?: string[];`);
    else typeLines.push(`  ${e.key}?: string;`);
  }
  for (const [key, spec] of propEntries) {
    if (extraKeys.has(key)) continue;
    const t = tsTypeForProp(key, spec);
    typeLines.push(`  ${key}?: ${t};`);
  }
  if (meta.kind === "wrapper" && !propEntries.some(([key]) => key === "children")) typeLines.push("  children?: React.ReactNode;");
  if (meta.sharedProps) {
    typeLines.push("  palette?: PaletteId;");
    typeLines.push("  theme?: ThemeMode;");
    typeLines.push("  fontFamily?: FontId | (string & {});");
    typeLines.push("  background?: BackgroundInput;");
    typeLines.push("  grid?: boolean;");
    typeLines.push("  grain?: number | boolean;");
    typeLines.push("  scale?: number;");
    typeLines.push("  speed?: number;");
    typeLines.push("  delay?: number;");
    typeLines.push("  accent?: string;");
  } else {
    typeLines.push("  palette?: PaletteId;");
    typeLines.push("  theme?: ThemeMode;");
    if (hasFont) typeLines.push("  fontFamily?: FontId | (string & {});");
    typeLines.push("  accent?: string;");
    typeLines.push("  background?: BackgroundInput;");
    typeLines.push("  grid?: boolean;");
    typeLines.push("  grain?: number | boolean;");
    typeLines.push("  scale?: number;");
    typeLines.push("  speed?: number;");
    typeLines.push("  delay?: number;");
  }
  const propsType = `type ${elementName}Props = {\n${typeLines.join("\n")}\n};`;

  // ---- destructuring params
  const paramLines: string[] = [];
  for (const e of extras) {
    if (e.type === "json") {
      paramLines.push(`  ${e.key} = ${literal(e.default)},`);
    } else {
      paramLines.push(`  ${e.key} = ${JSON.stringify(e.default)},`);
    }
  }
  for (const [key, spec] of propEntries) {
    if (extraKeys.has(key)) continue;
    paramLines.push(`  ${propDefaultExpr(meta, key, spec, initial)},`);
  }
  if (meta.sharedProps) {
    paramLines.push('  palette = "saint-orange",');
    paramLines.push('  theme = "dark",');
    paramLines.push('  fontFamily = "sans",');
    paramLines.push('  background = "canvas",');
    paramLines.push("  grid = true,");
    paramLines.push("  grain = 0,");
    paramLines.push("  scale = 1,");
    paramLines.push("  speed = 1,");
    paramLines.push("  delay = 0,");
    paramLines.push('  accent = "",');
  } else {
    paramLines.push('  palette = "saint-orange",');
    paramLines.push('  theme = "dark",');
    if (hasFont) paramLines.push('  fontFamily = "sans",');
    paramLines.push('  accent = "",');
    paramLines.push('  background = "canvas",');
    paramLines.push("  grid = true,");
    paramLines.push("  grain = 0,");
    paramLines.push("  scale = 1,");
    paramLines.push("  speed = 1,");
    paramLines.push("  delay = 0,");
  }
  const params = paramLines.join("\n");

  const frameLine = `  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const elLead = Math.round(durationInFrames * 0.05); // exact 6 at 120 frames
  const elRun = Math.max(1, Math.round(durationInFrames * 0.8)); // exact 96 at 120 frames
  const progress = Math.max(0, Math.min(1, (frame - elLead) / elRun));`;

  const rolesLine = `  const roles = rolesFor(palette ?? "saint-orange", theme ?? "dark", accent || undefined);`;
  const centeredStyle = `style={{ position: "absolute", inset: 0, ...(background === "none" ? { display: "grid", placeItems: "center" } : {}) }}`;

  const jsxAttr = (list: string[]) => list.join("\n        ");

  let body: string;

  if (slug === "extrude") {
    body = `  const roles = rolesFor(palette ?? "saint-orange", theme ?? "dark", accent || undefined);
  const k = ease.inOutCubic(retime(progress, speed, delay));
  const dxd = (dx ?? 12) * k;
  const dyd = (dy ?? 18) * k;
  const stageValues = { theme, palette, accent: accent || undefined, background, grid, grain, scale };
  const demo = (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
      <svg viewBox="0 0 600 220" width="88%">
        <Extrude
          silhouette={
            <text x={300} y={150} textAnchor="middle" fontSize={150} fontWeight={800} letterSpacing={-8} fontFamily={fontStack(fontFamily) ?? FONTS.sans}>
              {text}
            </text>
          }
          dx={dxd}
          dy={dyd}
          face={face || roles.accent}
          side={side || mix(roles.accent, "#000000", 0.55)}
        />
      </svg>
    </div>
  );
  return background === "none" ? (
    <div style={{ position: "absolute", inset: 0, color: roles.ink, ...(scale !== 1 ? { transform: \`scale(\${scale})\`, transformOrigin: "center" } : {}) }}>{demo}</div>
  ) : (
    <ThemedStage values={stageValues} align="stretch">{demo}</ThemedStage>
  );`;
  } else if (slug === "shape-transform") {
    body = `  const roles = rolesFor(palette ?? "saint-orange", theme ?? "dark", accent || undefined);
  const stageValues = { theme, palette, accent: accent || undefined, background, grid, grain, scale };
  const demo = (
    <div style={{ position: "absolute", inset: 0 }}>
      <ShapeTransform
        progress={ease.inOutCubic(retime(progress, speed, delay))}
        stationary={stationary ?? true}
        arc={arc ?? 0}
        stretch={stretch ?? 0}
        fill={fill || roles.accent}
        from={from ?? { x: 320, y: 180, width: 56, height: 56, radius: 28 }}
        to={to ?? { x: 320, y: 180, width: 300, height: 110, radius: 22 }}
      />
    </div>
  );
  return background === "none" ? (
    <div style={{ position: "absolute", inset: 0, color: roles.ink, ...(scale !== 1 ? { transform: \`scale(\${scale})\`, transformOrigin: "center" } : {}) }}>{demo}</div>
  ) : (
    <ThemedStage values={stageValues} align="stretch">{demo}</ThemedStage>
  );`;
  } else if (slug === "corner-peel") {
    const attrs = [...sharedPassList(meta), ...ownPassList(meta, ["children"])].join("\n        ");
    body = `  ${rolesLine}
  return (
    <div style={{ position: "absolute", inset: 0, background: roles.secondary }}>
      <CornerPeel
        ${attrs}
      >
        <div style={{ position: "absolute", inset: 0, background: roles.accent, color: roles.onAccent, display: "grid", placeItems: "center", fontSize: 64, fontWeight: 700, letterSpacing: "-.04em" }}>
          {children ?? label}
        </div>
      </CornerPeel>
    </div>
  );`;
  } else if (slug === "paper-flip") {
    const attrs = [...sharedPassList(meta), ...ownPassList(meta, ["children"])].join("\n        ");
    body = `  ${rolesLine}
  return (
    <div ${centeredStyle}>
      <PaperFlip
        ${attrs}
      >
        {children ?? Array.from({ length: 12 }, (_, j) => (
          <div key={j} style={{ width: 84, height: 84, borderRadius: 10, background: [roles.accent, roles.secondary, roles.tertiary, roles.surface][j % 4], display: "grid", placeItems: "center", border: \`1px solid \${alpha(roles.ink, 0.08)}\` }}>
            <Glyph kind={j} size={34} color={j % 4 === 3 ? roles.accent : roles.onAccent} />
          </div>
        ))}
      </PaperFlip>
    </div>
  );`;
  } else if (slug === "orbit") {
    const attrs = [...sharedPassList(meta), ...ownPassList(meta, ["children"])].join("\n        ");
    body = `  ${rolesLine}
  return (
    <div ${centeredStyle}>
      <Orbit
        ${attrs}
      >
        {children ?? [roles.accent, roles.secondary, roles.tertiary, roles.accent, roles.secondary, roles.ink].map((c, j) => (
          <Ball key={j} c={c} s={34 + j * 5} />
        ))}
      </Orbit>
    </div>
  );`;
  } else if (slug === "tracking-reveal") {
    const attrs = [...sharedPassList(meta), ...ownPassList(meta, ["children"])].join("\n        ");
    body = `  ${rolesLine}
  return (
    <div style={{ position: "absolute", inset: 0, color: roles.ink, ...(background === "none" ? { display: "grid", placeItems: "center" } : {}) }}>
      <TrackingReveal
        ${attrs}
      >
        {children ?? text}
      </TrackingReveal>
    </div>
  );`;
  } else if (slug === "dock") {
    const attrs = [...sharedPassList(meta), ...ownPassList(meta, ["children"])].join("\n        ");
    body = `  ${rolesLine}
  return (
    <div ${centeredStyle}>
      <Dock
        ${attrs}
      >
        {children ?? (
          <div style={{ width: 150, height: 150, borderRadius: 34, background: \`linear-gradient(150deg, \${mix(roles.accent, "#fff", 0.2)}, \${roles.accent})\`, display: "grid", placeItems: "center", boxShadow: \`0 20px 40px -12px \${alpha(roles.shadow, 0.5)}\` }}>
            <Glyph kind={3} size={70} color={roles.onAccent} />
          </div>
        )}
      </Dock>
    </div>
  );`;
  } else if (slug === "dot-drift") {
    const attrs = [...sharedPassList(meta), ...ownPassList(meta, ["children"])].join("\n        ");
    body = `  ${rolesLine}
  return (
    <div ${centeredStyle}>
      <DotDrift
        ${attrs}
      >
        {children ?? (
          <div style={{ fontSize: 86, fontWeight: 700, letterSpacing: "-0.05em", color: roles.ink }}>{text}</div>
        )}
      </DotDrift>
    </div>
  );`;
  } else if (slug === "fisheye-picker") {
    const attrs = [
      ...sharedPassList(meta),
      ...ownPassList(meta, ["children", "items"]).filter((a) => !a.startsWith("items=")),
      "items={items ?? labels.map((w, j) => (",
    ].join("\n        ");
    body = `  ${rolesLine}
  return (
    <div ${centeredStyle}>
      <FisheyePicker
        ${attrs}
          <div key={w} style={{ display: "inline-flex", alignItems: "center", gap: 14, fontSize: 40, fontWeight: 650, letterSpacing: "-0.03em", color: roles.ink }}>
            <Glyph kind={j} size={26} color={roles.accent} />
            {w}
          </div>
        ))} 
      />
    </div>
  );`;
  } else if (slug === "glowing-trace") {
    const attrs = [
      ...sharedPassList(meta),
      ...ownPassList(meta, ["children"]).map((a) => (a.startsWith("width=") ? "width={width || \"86%\"}" : a)),
    ].join("\n        ");
    body = `  return (
    <div ${centeredStyle}>
      <GlowingTrace
        ${attrs}
      />
    </div>
  );`;
  } else if (meta.kind === "text") {
    const attrs = [...sharedPassList(meta), ...ownPassList(meta)].join("\n        ");
    body = `  const outer = useEffectProps({ progress, theme, palette, accent: accent || undefined, fontFamily, background, grid, grain, scale, speed, delay });
  return (
    <div style={{ ...galleryTextStyle(outer.roles, String(text ?? ${JSON.stringify(meta.name)})), ...(background === "none" ? { display: "grid", placeItems: "center" } : {}) }}>
      <${componentName}
        ${attrs}
      />
    </div>
  );`;
  } else if (isSmallWrapper) {
    const attrs = [...sharedPassList(meta, { compact: true }), ...ownPassList(meta, ["children"])].join("\n          ");
    body = `  ${rolesLine}
  const stageBox = (
    <div style={{ position: "relative", width: 440, height: 250 }}>
      <${componentName}
        ${attrs}
      >
        {children ?? <DemoCard roles={roles} title={cardTitle} kicker={cardKicker} w={260} h={150} glyph={${slug.length}} />}
      </${componentName}>
    </div>
  );
  return background === "none" ? (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
      {stageBox}
    </div>
  ) : (
    <ThemedStage values={{ theme, palette, accent: accent || undefined, background, grid, grain, scale }}>
      {stageBox}
    </ThemedStage>
  );`;
  } else if (isStandardWrapper) {
    const attrs = [...sharedPassList(meta), ...ownPassList(meta, ["children"])].join("\n        ");
    body = `  ${rolesLine}
  return (
    <div ${centeredStyle}>
      <${componentName}
        ${attrs}
      >
        {children ?? <DemoCard roles={roles} title={cardTitle} kicker={cardKicker} w={380} h={214} glyph={${slug.length}} />}
      </${componentName}>
    </div>
  );`;
  } else {
    // scene
    const skipChildren = meta.props["children"]?.kind === "node" ? [] : [];
    void skipChildren;
    const attrs = [...sharedPassList(meta), ...ownPassList(meta)].join("\n        ");
    body = `  return (
    <div ${centeredStyle}>
      <${componentName}
        ${attrs}
      />
    </div>
  );`;
  }

  return `${propsType}

export const ${elementName}: React.FC<${elementName}Props> = ({
${params}
}) => {
${frameLine}
${body}
};`;
}

/* ------------------------------------------------------------------- main loop */

const generated: Record<string, unknown>[] = [];
const effectsInOrder = EFFECTS.filter((m) => !PRESERVED_SLUGS.has(m.slug) && !EXCLUDED_SLUGS.has(m.slug));

if (effectsInOrder.length !== 100) {
  throw new Error(`Expected 100 generated effects, found ${effectsInOrder.length}`);
}

for (const slug of EXCLUDED_SLUGS) {
  fs.rmSync(path.join(outDir, `${slug}.element.tsx`), { force: true });
}

for (const meta of effectsInOrder) {
  const hasFont = !NO_FONT.has(meta.slug);
  const extras = extraPropsFor(meta);
  const initial = buildInitialProps(meta, hasFont, extras);
  const controls = controlsFor(meta, hasFont, extras);
  const deps = dependenciesFor(meta, hasFont);

  const bundle = bundleFor(meta, hasFont);
  const wrapper = buildWrapper(meta, hasFont, extras, initial);

  const source = [
    MIT,
    "",
    ...bundle.imports,
    "",
    ...bundle.modules,
    "",
    WRAPPER_HELPERS.trim(),
    "",
    wrapper,
    "",
  ].join("\n").replace(/\n{3,}/g, "\n\n");

  const sourceFile = `${meta.slug}.element.tsx`;
  fs.writeFileSync(path.join(outDir, sourceFile), source, "utf8");

  generated.push({
    slug: meta.slug,
    displayName: meta.name,
    sourceFile,
    effectSlug: meta.slug,
    category: meta.category,
    description: meta.description,
    dimensions: { width: 640, height: 360 },
    durationInFrames: 120,
    dependencies: deps,
    initialProps: initial,
    controls,
  });
}

const catalogLines = [
  "// Generated by scripts/generate-elements.ts. Do not edit by hand.",
  "// Plain data only (no Vite imports, JSX or React), safe for Node and the browser.",
  'import type { ElementDef } from "./catalog";',
  "",
  "export const GENERATED_ELEMENT_DEFS: readonly ElementDef[] = [",
  ...generated.map((def) => `  ${JSON.stringify(def)},`),
  "];",
  "",
].join("\n");
fs.writeFileSync(catalogOut, catalogLines, "utf8");

console.log(`generate-elements: wrote ${generated.length} element sources and catalog.generated.ts`);
