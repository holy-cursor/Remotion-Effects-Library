/**
 * Node-safe catalogue of the Remotion Elements.
 *
 * This file has no Vite-specific imports (`?raw`, CSS, JSX), so it runs in the
 * browser (registry.ts) and in Node (`tsx scripts/prerender.ts`) alike.
 * The browser reads each Element's `sourceCode` through Vite `?raw`; the
 * prerender script reads the same file from disk with `fs.readFileSync`.
 */
import type { ElementDependency, ElementInitialProps } from "@remotion/studio-protocol";
import { EFFECTS } from "../../../meta/effects";
import { GENERATED_ELEMENT_DEFS } from "./catalog.generated";

export type ElementControl =
  | { key: string; kind: "text"; label: string }
  | { key: string; kind: "number"; label: string; min: number; max: number; step: number }
  | { key: string; kind: "boolean"; label: string }
  | { key: string; kind: "color"; label: string; optional?: boolean }
  | { key: string; kind: "vec2"; label: string; min: number; max: number; step: number }
  | { key: string; kind: "select"; label: string; options: { value: string; label: string }[] };

export type ElementDef = {
  slug: string;
  displayName: string;
  /** File name under gallery/src/elements/sources/ */
  sourceFile: string;
  /** Matching slug in the original 117-effect gallery. */
  effectSlug: string;
  category: string;
  description: string;
  dimensions: { width: number; height: number };
  durationInFrames: number;
  dependencies: ElementDependency[];
  initialProps: ElementInitialProps;
  controls: ElementControl[];
};

const PALETTE_OPTIONS = [
  { value: "saint-orange", label: "Saint Orange" },
  { value: "graphite", label: "Graphite" },
  { value: "editorial", label: "Editorial" },
  { value: "indigo-signal", label: "Indigo Signal" },
  { value: "monochrome", label: "Monochrome" },
  { value: "ember", label: "Late Ember" },
];

/** Shared controls, matching the gallery's Customize panel for sharedProps effects. */
const sharedControls = (opts: { font?: boolean } = {}): ElementControl[] => [
  ...(opts.font === false
    ? []
    : [{ key: "fontFamily", kind: "select" as const, label: "fontFamily", options: [
        { value: "sans", label: "Inter Tight" },
        { value: "grotesk", label: "Space Grotesk" },
        { value: "serif", label: "Instrument Serif" },
        { value: "display", label: "Fraunces" },
        { value: "mono", label: "JetBrains Mono" },
        { value: "system", label: "System UI" },
      ] }]),
  { key: "theme", kind: "select", label: "theme", options: [
    { value: "dark", label: "dark" },
    { value: "light", label: "light" },
  ] },
  { key: "palette", kind: "select", label: "palette", options: PALETTE_OPTIONS },
  { key: "accent", kind: "color", label: "accent", optional: true },
  { key: "background", kind: "select", label: "background", options: [
    { value: "canvas", label: "canvas" },
    { value: "surface", label: "surface" },
    { value: "none", label: "none" },
  ] },
  { key: "scale", kind: "number", label: "scale", min: 0.5, max: 2, step: 0.01 },
  { key: "speed", kind: "number", label: "speed", min: 0.25, max: 2, step: 0.01 },
  { key: "delay", kind: "number", label: "delay", min: 0, max: 0.9, step: 0.01 },
  { key: "grain", kind: "number", label: "grain", min: 0, max: 1, step: 0.01 },
  { key: "grid", kind: "boolean", label: "grid" },
];

const INTER_TIGHT: ElementDependency = { name: "@fontsource-variable/inter-tight", version: "5.3.0" };

const PRESERVED_ELEMENT_DEFS: readonly ElementDef[] = [
  {
    slug: "scramble",
    displayName: "Scramble",
    sourceFile: "scramble.element.tsx",
    effectSlug: "scramble",
    category: "text",
    description: "Decoder text: characters churn through a glyph pool and lock in left to right.",
    dimensions: { width: 640, height: 360 },
    durationInFrames: 120,
    dependencies: [INTER_TIGHT],
    initialProps: {
      text: "DECODED SIGNAL",
      pool: "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+/<>",
      churn: 0.35,
      fontSize: 68,
      seed: 3,
      palette: "saint-orange",
      theme: "dark",
      fontFamily: "sans",
      background: "canvas",
      grid: true,
      grain: 0,
      scale: 1,
      speed: 1,
      delay: 0,
      accent: "",
    },
    controls: [
      { key: "text", kind: "text", label: "text" },
      { key: "pool", kind: "text", label: "pool" },
      { key: "churn", kind: "number", label: "churn", min: 0.05, max: 0.9, step: 0.01 },
      { key: "fontSize", kind: "number", label: "fontSize", min: 24, max: 160, step: 1 },
      { key: "seed", kind: "number", label: "seed", min: 0, max: 99, step: 1 },
      ...sharedControls(),
    ],
  },
  {
    slug: "roll-counter",
    displayName: "Roll Counter",
    sourceFile: "roll-counter.element.tsx",
    effectSlug: "roll-counter",
    category: "numbers",
    description: "Odometer counter: each digit column rolls, with blur proportional to its speed.",
    dimensions: { width: 640, height: 360 },
    durationInFrames: 120,
    dependencies: [INTER_TIGHT],
    initialProps: {
      from: 0,
      to: 48250,
      prefix: "$",
      suffix: "",
      grouping: true,
      fontSize: 80,
      palette: "saint-orange",
      theme: "dark",
      fontFamily: "sans",
      background: "canvas",
      grid: true,
      grain: 0,
      scale: 1,
      speed: 1,
      delay: 0,
      accent: "",
    },
    controls: [
      { key: "from", kind: "number", label: "from", min: -100000, max: 1000000, step: 1 },
      { key: "to", kind: "number", label: "to", min: -100000, max: 1000000, step: 1 },
      { key: "prefix", kind: "text", label: "prefix" },
      { key: "suffix", kind: "text", label: "suffix" },
      { key: "grouping", kind: "boolean", label: "grouping" },
      { key: "fontSize", kind: "number", label: "fontSize", min: 24, max: 200, step: 1 },
      ...sharedControls(),
    ],
  },
  {
    slug: "compression-ring",
    displayName: "Compression Ring",
    sourceFile: "compression-ring.element.tsx",
    effectSlug: "compression-ring",
    category: "numbers",
    description: "A full ring compresses to a sliver while a lagging trail arc follows it in.",
    dimensions: { width: 640, height: 360 },
    durationInFrames: 120,
    dependencies: [INTER_TIGHT],
    initialProps: {
      end: 0.22,
      size: 200,
      thickness: 17,
      showValue: true,
      label: "Compressed",
      color: "",
      trailColor: "",
      palette: "saint-orange",
      theme: "dark",
      fontFamily: "sans",
      background: "canvas",
      grid: true,
      grain: 0,
      scale: 1,
      speed: 1,
      delay: 0,
      accent: "",
    },
    controls: [
      { key: "end", kind: "number", label: "end", min: 0, max: 1, step: 0.01 },
      { key: "size", kind: "number", label: "size", min: 80, max: 320, step: 1 },
      { key: "thickness", kind: "number", label: "thickness", min: 4, max: 40, step: 1 },
      { key: "showValue", kind: "boolean", label: "showValue" },
      { key: "label", kind: "text", label: "label" },
      { key: "color", kind: "color", label: "color", optional: true },
      { key: "trailColor", kind: "color", label: "trailColor", optional: true },
      ...sharedControls(),
    ],
  },
  {
    slug: "text-light-sweep",
    displayName: "Text Light Sweep",
    sourceFile: "text-light-sweep.element.tsx",
    effectSlug: "text-light-sweep",
    category: "text",
    description: "Per-letter light sweep: a bright front, a coloured wake and a return to the base colour.",
    dimensions: { width: 1280, height: 720 },
    durationInFrames: 120,
    dependencies: [INTER_TIGHT],
    initialProps: {
      text: "Text Light Sweep",
      baseColor: "#ffffff",
      highlightColor: "#C2F1FF",
      trailColor: "#0095C2",
      sweepStart: 0.18,
      sweepEnd: 0.8,
      retainLastWord: true,
      fontSize: 68,
      palette: "saint-orange",
      theme: "dark",
      fontFamily: "sans",
      background: "canvas",
      grid: true,
      grain: 0,
      scale: 1,
      speed: 1,
      delay: 0,
      accent: "",
    },
    controls: [
      { key: "text", kind: "text", label: "text" },
      { key: "baseColor", kind: "color", label: "baseColor" },
      { key: "highlightColor", kind: "color", label: "highlightColor" },
      { key: "trailColor", kind: "color", label: "trailColor" },
      { key: "sweepStart", kind: "number", label: "sweepStart", min: 0, max: 0.8, step: 0.01 },
      { key: "sweepEnd", kind: "number", label: "sweepEnd", min: 0.2, max: 1, step: 0.01 },
      { key: "retainLastWord", kind: "boolean", label: "retainLastWord" },
      { key: "fontSize", kind: "number", label: "fontSize", min: 24, max: 160, step: 1 },
      ...sharedControls(),
    ],
  },
  {
    slug: "molten-metal",
    displayName: "Molten Metal",
    sourceFile: "molten-metal.element.tsx",
    effectSlug: "molten-metal",
    category: "texture",
    description: "WebGL liquid-metal field. Driven by the Remotion frame; colours and flow are props.",
    dimensions: { width: 1280, height: 720 },
    durationInFrames: 120,
    dependencies: [{ name: "ogl", version: "1.0.11" }],
    initialProps: {
      color1: "#b05201",
      color2: "#FB7501",
      color3: "#FAD889",
      backgroundColor: "#0C0D0F",
      lightMode: false,
      paletteOnly: true,
      speed: 0.6,
      scale: 2.8,
      detail: 3,
      glow: 2,
      coreSize: 0.1,
      swirl: 1,
      fold: -0.2,
      blackPoint: 0.05,
      brightness: 1.8,
      colorMode: "molten",
      grain: false,
      grainIntensity: 0.05,
      opacity: 1,
    },
    controls: [
      { key: "color1", kind: "color", label: "color1" },
      { key: "color2", kind: "color", label: "color2" },
      { key: "color3", kind: "color", label: "color3" },
      { key: "backgroundColor", kind: "color", label: "backgroundColor" },
      { key: "colorMode", kind: "select", label: "colorMode", options: [
        { value: "molten", label: "molten" },
        { value: "ember", label: "ember" },
        { value: "frost", label: "frost" },
      ] },
      { key: "lightMode", kind: "boolean", label: "lightMode" },
      { key: "paletteOnly", kind: "boolean", label: "paletteOnly" },
      { key: "speed", kind: "number", label: "speed", min: 0, max: 2, step: 0.05 },
      { key: "scale", kind: "number", label: "scale", min: 1, max: 8, step: 0.1 },
      { key: "detail", kind: "number", label: "detail", min: 1, max: 8, step: 1 },
      { key: "glow", kind: "number", label: "glow", min: 0, max: 4, step: 0.1 },
      { key: "coreSize", kind: "number", label: "coreSize", min: 0.01, max: 0.5, step: 0.01 },
      { key: "swirl", kind: "number", label: "swirl", min: -3, max: 3, step: 0.05 },
      { key: "fold", kind: "number", label: "fold", min: -1, max: 1, step: 0.01 },
      { key: "blackPoint", kind: "number", label: "blackPoint", min: 0, max: 0.5, step: 0.01 },
      { key: "brightness", kind: "number", label: "brightness", min: 0.2, max: 3, step: 0.1 },
      { key: "grain", kind: "boolean", label: "grain" },
      { key: "grainIntensity", kind: "number", label: "grainIntensity", min: 0, max: 0.5, step: 0.01 },
      { key: "opacity", kind: "number", label: "opacity", min: 0, max: 1, step: 0.01 },
    ],
  },
  {
    slug: "logo-landing",
    displayName: "Logo Landing",
    sourceFile: "logo-landing.element.tsx",
    effectSlug: "logo-landing",
    category: "paths",
    description: "A mark falls, squashes on contact, rebounds and settles on its shadow.",
    dimensions: { width: 640, height: 360 },
    durationInFrames: 120,
    dependencies: [],
    initialProps: {
      palette: "saint-orange",
      theme: "dark",
      background: "canvas",
      grid: true,
      grain: 0,
      scale: 1,
      speed: 1,
      delay: 0,
      accent: "",
    },
    controls: sharedControls({ font: false }),
  },
];

/** The selected 106 Elements, ordered the same way as meta/effects.ts. */
export const ELEMENT_DEFS: readonly ElementDef[] = (() => {
  const all = [...PRESERVED_ELEMENT_DEFS, ...GENERATED_ELEMENT_DEFS];
  const order = new Map(EFFECTS.map((m, i) => [m.slug, i]));
  return all.slice().sort((a, b) => (order.get(a.slug) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.slug) ?? Number.MAX_SAFE_INTEGER));
})();

export const ELEMENT_BY_SLUG: Readonly<Record<string, ElementDef>> = Object.fromEntries(
  ELEMENT_DEFS.map((d) => [d.slug, d]),
);

export const CATEGORY_LABELS: Readonly<Record<string, string>> = {
  reveals: "Reveals & Masks",
  text: "Typography",
  numbers: "Numbers & Progress",
  depth: "Depth & Camera",
  transitions: "Transitions",
  paths: "Paths & Particles",
  texture: "Light & Texture",
  ui: "UI Animation",
  data: "Data & Charts",
  primitives: "Primitives",
};
