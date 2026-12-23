// Remotion Effects Library by Saint (David Adeyemi) · https://effects.davidade.xyz · MIT License

import React, { createContext, useContext, useId, useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import "@fontsource-variable/inter-tight";

/* ---- inlined from core/tokens.ts (verbatim) ---- */

/**
 * Design tokens for shared-effects.
 *
 * Two layers:
 *  1. Primitives: raw values, referenced only inside this file.
 *  2. Roles: what effect code reads. Effects never hard-code hex values;
 *     they read roles from `resolveEffect()` (see ./effect.ts).
 *
 * A palette has a light and a dark role set. A style preset bundles a
 * palette with a font, grain and motion defaults.
 */

type ThemeMode = "light" | "dark";

/** Semantic colour roles. Keep this list small; add a role only when two effects need it. */
type Roles = {
  /** Full-bleed backdrop behind an effect. */
  canvas: string;
  /** Cards, panels, keys, rows. */
  surface: string;
  /** Hairlines, inactive tracks, grid dots. */
  line: string;
  /** Primary text and strong marks. */
  ink: string;
  /** Secondary text, captions, axis labels. */
  inkMuted: string;
  /** The one colour that carries the motion's focal point. */
  accent: string;
  /** Text and icons placed on top of `accent`. */
  onAccent: string;
  /** Supporting accent used for a second series or a warm/cool partner. */
  secondary: string;
  /** Third tone for gradients, highlights and selection fills. */
  tertiary: string;
  /** Soft shadow / glow colour (use with alpha). */
  shadow: string;
};

type Palette = {
  id: string;
  name: string;
  description: string;
  light: Roles;
  dark: Roles;
};

/* ---------------------------------------------------------------- primitives */
const saint = {
  white: "#FFFFFE",
  orange: "#FB7501",
  red: "#FB4001",
  amber: "#FBA107",
  yellow: "#FAD889",
  cream: "#F6E7C1",
  // Dark mode uses cool neutrals.
  night: "#0C0D0F",
  nightRaised: "#17191C",
  nightLine: "#2A2D31",
  creamMuted: "#A1A1AA",
};
const graphite = {
  paper: "#F7F7F5",
  card: "#FFFFFF",
  line: "#E2E2DE",
  ink: "#151517",
  muted: "#6B6B70",
  blue: "#3D5AFE",
  sky: "#7FA2FF",
  ice: "#C9D6FF",
  night: "#0E0F12",
  nightRaised: "#17191E",
  nightLine: "#2A2D35",
  fog: "#ECECEF",
  fogMuted: "#8B8E99",
};
const editorial = {
  paper: "#F3EEE4",
  card: "#FBF8F2",
  line: "#DDD4C3",
  ink: "#1C1A17",
  muted: "#6E665A",
  red: "#D7301F",
  ochre: "#C98A1B",
  sand: "#E9D9B6",
  night: "#14120F",
  nightRaised: "#1F1C17",
  nightLine: "#36302A",
  bone: "#EFE7D8",
  boneMuted: "#9C9283",
};
const indigo = {
  paper: "#F4F3FA",
  card: "#FFFFFF",
  line: "#DCDAEC",
  ink: "#17133A",
  muted: "#625D86",
  indigo: "#5B3DF5",
  violet: "#9B87FF",
  lime: "#C6F432",
  night: "#0C0A1A",
  nightRaised: "#161330",
  nightLine: "#2B2650",
  mist: "#EEEBFF",
  mistMuted: "#8F89B5",
};
const mono = {
  paper: "#F2F2F2",
  card: "#FFFFFF",
  line: "#D9D9D9",
  ink: "#111111",
  muted: "#6A6A6A",
  mid: "#9A9A9A",
  night: "#0B0B0B",
  nightRaised: "#171717",
  nightLine: "#2E2E2E",
  snow: "#F0F0F0",
  snowMuted: "#8A8A8A",
};
const ember = {
  night: "#120C0A",
  raised: "#1E1411",
  line: "#3B2720",
  ink: "#FFE9D6",
  muted: "#A88D7B",
  ember: "#FF5A1F",
  gold: "#FFB547",
  rose: "#FF8A6B",
  paper: "#FFF4EA",
  card: "#FFFFFF",
  paperLine: "#F1D9C6",
  paperInk: "#3A1A0E",
  paperMuted: "#8A6553",
};

/* ------------------------------------------------------------------ palettes */
const PALETTES = {
  "saint-orange": {
    id: "saint-orange",
    name: "Saint Orange",
    description: "Orange and cream. The default look of this library.",
    light: {
      canvas: saint.white,
      surface: saint.white,
      line: saint.cream,
      ink: saint.red,
      inkMuted: saint.orange,
      accent: saint.orange,
      onAccent: saint.white,
      secondary: saint.amber,
      tertiary: saint.yellow,
      shadow: saint.amber,
    },
    dark: {
      canvas: saint.night,
      surface: saint.nightRaised,
      line: saint.nightLine,
      ink: saint.cream,
      inkMuted: saint.creamMuted,
      accent: saint.orange,
      onAccent: saint.white,
      secondary: saint.amber,
      tertiary: saint.yellow,
      shadow: "#000000",
    },
  },
  graphite: {
    id: "graphite",
    name: "Graphite",
    description: "Neutral product UI: quiet greys with one cobalt accent.",
    light: {
      canvas: graphite.paper,
      surface: graphite.card,
      line: graphite.line,
      ink: graphite.ink,
      inkMuted: graphite.muted,
      accent: graphite.blue,
      onAccent: "#FFFFFF",
      secondary: graphite.sky,
      tertiary: graphite.ice,
      shadow: "#1B2440",
    },
    dark: {
      canvas: graphite.night,
      surface: graphite.nightRaised,
      line: graphite.nightLine,
      ink: graphite.fog,
      inkMuted: graphite.fogMuted,
      accent: graphite.sky,
      onAccent: graphite.night,
      secondary: graphite.blue,
      tertiary: "#3A4A7A",
      shadow: "#000000",
    },
  },
  editorial: {
    id: "editorial",
    name: "Editorial",
    description: "Printed-matter warmth: bone paper, black ink, a single vermilion.",
    light: {
      canvas: editorial.paper,
      surface: editorial.card,
      line: editorial.line,
      ink: editorial.ink,
      inkMuted: editorial.muted,
      accent: editorial.red,
      onAccent: editorial.card,
      secondary: editorial.ochre,
      tertiary: editorial.sand,
      shadow: "#3A2A14",
    },
    dark: {
      canvas: editorial.night,
      surface: editorial.nightRaised,
      line: editorial.nightLine,
      ink: editorial.bone,
      inkMuted: editorial.boneMuted,
      accent: "#E8513E",
      onAccent: editorial.night,
      secondary: editorial.ochre,
      tertiary: "#4A3B22",
      shadow: "#000000",
    },
  },
  "indigo-signal": {
    id: "indigo-signal",
    name: "Indigo Signal",
    description: "Indigo, black and white with a lime signal colour for one key moment.",
    light: {
      canvas: indigo.paper,
      surface: indigo.card,
      line: indigo.line,
      ink: indigo.ink,
      inkMuted: indigo.muted,
      accent: indigo.indigo,
      onAccent: "#FFFFFF",
      secondary: indigo.violet,
      tertiary: indigo.lime,
      shadow: "#2A1F7A",
    },
    dark: {
      canvas: indigo.night,
      surface: indigo.nightRaised,
      line: indigo.nightLine,
      ink: indigo.mist,
      inkMuted: indigo.mistMuted,
      accent: indigo.violet,
      onAccent: indigo.night,
      secondary: indigo.indigo,
      tertiary: indigo.lime,
      shadow: "#000000",
    },
  },
  monochrome: {
    id: "monochrome",
    name: "Monochrome",
    description: "Grayscale only. Motion and type carry everything.",
    light: {
      canvas: mono.paper,
      surface: mono.card,
      line: mono.line,
      ink: mono.ink,
      inkMuted: mono.muted,
      accent: mono.ink,
      onAccent: mono.card,
      secondary: mono.mid,
      tertiary: mono.line,
      shadow: "#000000",
    },
    dark: {
      canvas: mono.night,
      surface: mono.nightRaised,
      line: mono.nightLine,
      ink: mono.snow,
      inkMuted: mono.snowMuted,
      accent: mono.snow,
      onAccent: mono.night,
      secondary: mono.snowMuted,
      tertiary: mono.nightLine,
      shadow: "#000000",
    },
  },
  ember: {
    id: "ember",
    name: "Late Ember",
    description: "Warm glow on near-black; a dark-first sibling of Saint Orange.",
    light: {
      canvas: ember.paper,
      surface: ember.card,
      line: ember.paperLine,
      ink: ember.paperInk,
      inkMuted: ember.paperMuted,
      accent: ember.ember,
      onAccent: "#FFFFFF",
      secondary: ember.gold,
      tertiary: ember.rose,
      shadow: "#7A2A0A",
    },
    dark: {
      canvas: ember.night,
      surface: ember.raised,
      line: ember.line,
      ink: ember.ink,
      inkMuted: ember.muted,
      accent: ember.ember,
      onAccent: "#FFFFFF",
      secondary: ember.gold,
      tertiary: ember.rose,
      shadow: "#000000",
    },
  },
} as const satisfies Record<string, Palette>;

type PaletteId = keyof typeof PALETTES;
const PALETTE_IDS = Object.keys(PALETTES) as PaletteId[];
const DEFAULT_PALETTE: PaletteId = "saint-orange";

/* --------------------------------------------------------------------- fonts */
const FONTS = {
  sans: '"Inter Tight Variable", "Inter Tight", Inter, "Segoe UI", system-ui, sans-serif',
  grotesk: '"Space Grotesk Variable", "Space Grotesk", "Inter Tight Variable", system-ui, sans-serif',
  serif: '"Instrument Serif", "Fraunces Variable", Georgia, serif',
  display: '"Fraunces Variable", Fraunces, Georgia, serif',
  mono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, Consolas, monospace',
  system: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
} as const;
type FontId = keyof typeof FONTS;
/** Inherit keeps the legacy behaviour: the effect uses whatever font its parent sets. */
const DEFAULT_FONT = "inherit";

/* ------------------------------------------------------------- style presets */
type StylePreset = {
  id: string;
  name: string;
  description: string;
  palette: PaletteId;
  theme: ThemeMode;
  fontFamily: FontId;
  grain: number;
  speed: number;
  delay: number;
  /** Optional accent override; omitted means the palette accent. */
  accent?: string;
};

const STYLE_PRESETS: readonly StylePreset[] = [
  {
    id: "saint-orange",
    name: "Saint Orange",
    description: "Cream and orange, crisp sans, no grain.",
    palette: "saint-orange",
    theme: "light",
    fontFamily: "sans",
    grain: 0,
    speed: 1,
    delay: 0,
  },
  {
    id: "saint-night",
    name: "Saint Night",
    description: "Saint Orange on warm black with a little film grain.",
    palette: "saint-orange",
    theme: "dark",
    fontFamily: "sans",
    grain: 0.35,
    speed: 1,
    delay: 0,
  },
  {
    id: "studio-graphite",
    name: "Studio Graphite",
    description: "Product-launch neutral. Dark graphite, cobalt focus, brisk timing.",
    palette: "graphite",
    theme: "dark",
    fontFamily: "grotesk",
    grain: 0.15,
    speed: 1.25,
    delay: 0,
  },
  {
    id: "broadsheet",
    name: "Broadsheet",
    description: "Editorial serif on bone paper, unhurried, with a print-like tooth.",
    palette: "editorial",
    theme: "light",
    fontFamily: "serif",
    grain: 0.45,
    speed: 0.85,
    delay: 0.05,
  },
  {
    id: "signal",
    name: "Signal",
    description: "Indigo night with a lime moment. Mono labels, fast in, long hold.",
    palette: "indigo-signal",
    theme: "dark",
    fontFamily: "mono",
    grain: 0.2,
    speed: 1.5,
    delay: 0,
  },
  {
    id: "ink-only",
    name: "Ink Only",
    description: "Monochrome and calm. Good for checking that motion reads without colour.",
    palette: "monochrome",
    theme: "light",
    fontFamily: "sans",
    grain: 0.1,
    speed: 0.9,
    delay: 0,
  },
  {
    id: "late-ember",
    name: "Late Ember",
    description: "Glowing warm accents on near-black, heavier grain, slower settle.",
    palette: "ember",
    theme: "dark",
    fontFamily: "display",
    grain: 0.55,
    speed: 0.8,
    delay: 0.04,
  },
];

/** Resolve roles for a palette and mode, then apply an accent and role overrides. */
function rolesFor(
  palette: PaletteId = DEFAULT_PALETTE,
  mode: ThemeMode = "light",
  accent?: string,
  overrides?: Partial<Roles>,
): Roles {
  const base: Roles = { ...PALETTES[palette][mode] };
  if (accent) base.accent = accent;
  return overrides ? { ...base, ...overrides } : base;
}

/** Resolve a font id or a raw CSS font-family string. */
function fontStack(font?: string): string | undefined {
  if (!font || font === "inherit") return undefined;
  return font in FONTS ? FONTS[font as FontId] : font;
}

/** `#RRGGBB` + alpha 0..1 → `#RRGGBBAA`. Other colour strings use color-mix. */
function alpha(color: string, a: number): string {
  const k = Math.max(0, Math.min(1, a));
  if (/^#[0-9a-f]{6}$/i.test(color)) {
    return color + Math.round(k * 255).toString(16).padStart(2, "0");
  }
  return `color-mix(in srgb, ${color} ${Math.round(k * 100)}%, transparent)`;
}

/** Mix two colours (0 → a, 1 → b). */
function mix(a: string, b: string, t: number): string {
  const k = Math.max(0, Math.min(1, t));
  return `color-mix(in srgb, ${a} ${Math.round((1 - k) * 100)}%, ${b})`;
}

/* ---- inlined from core/motion.ts (verbatim) ---- */

/**
 * Motion tokens. Every function is a pure map from progress (0..1) to a value,
 * so effects stay seekable and deterministic in Remotion.
 */

const clamp01 = (p: number) =>
  Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Per-item stagger: item i of n starts later; `spread` is the share of the timeline used for offsets. */
const stagger = (p: number, i: number, n: number, spread = 0.5) => {
  const start = n <= 1 ? 0 : (i / (n - 1)) * spread;
  return phase(p, start, start + (1 - spread));
};

const ease = {
  linear: (t: number) => clamp01(t),
  inCubic: (t: number) => clamp01(t) ** 3,
  outCubic: (t: number) => 1 - (1 - clamp01(t)) ** 3,
  outQuart: (t: number) => 1 - (1 - clamp01(t)) ** 4,
  outQuint: (t: number) => 1 - (1 - clamp01(t)) ** 5,
  inOutCubic: (t: number) => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  },
  inOutQuint: (t: number) => {
    const x = clamp01(t);
    return x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2;
  },
  outExpo: (t: number) => {
    const x = clamp01(t);
    return x === 1 ? 1 : 1 - 2 ** (-10 * x);
  },
  inOutExpo: (t: number) => {
    const x = clamp01(t);
    if (x === 0 || x === 1) return x;
    return x < 0.5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2;
  },
  /** Slight overshoot; good for pops. */
  outBack: (t: number, s = 1.6) => {
    const x = clamp01(t) - 1;
    return 1 + (s + 1) * x ** 3 + s * x ** 2;
  },
  smooth: (t: number) => {
    const x = clamp01(t);
    return x * x * (3 - 2 * x);
  },
};

type SpringToken = { damping: number; frequency: number };

/** Named spring feels. `damping` is the damping ratio (1 = no overshoot). */
const springs = {
  /** UI pop: quick, one small overshoot. */
  snappy: { damping: 0.62, frequency: 2.4 },
  /** Hero settle: soft overshoot, long tail. */
  soft: { damping: 0.72, frequency: 1.6 },
  /** Bouncy, for playful text. */
  bouncy: { damping: 0.42, frequency: 2.8 },
  /** Critically damped, no overshoot. */
  firm: { damping: 1, frequency: 2.2 },
} as const satisfies Record<string, SpringToken>;

/**
 * Closed-form damped spring from 0 to 1 over t in [0, 1].
 * Always returns exactly 1 at t >= 1 so final frames are stable.
 */
function spring01(t: number, s: SpringToken = springs.soft): number {
  const x = clamp01(t);
  if (x >= 1) return 1;
  if (x <= 0) return 0;
  const w = 2 * Math.PI * s.frequency;
  const z = Math.min(0.999, Math.max(0.05, s.damping));
  const wd = w * Math.sqrt(1 - z * z);
  const decay = Math.exp(-z * w * x);
  const v = 1 - decay * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x));
  // Blend into 1 over the last 15% so the endpoint is exact.
  const tail = phase(x, 0.85, 1);
  return lerp(v, 1, ease.smooth(tail));
}

/** Deterministic hash → [0, 1). */
const hash01 = (i: number, seed = 0) => {
  const h = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return h - Math.floor(h);
};

/* ---- inlined from core/effect.tsx (verbatim) ---- */

/**
 * Legacy palette shape still accepted by InventoryEffects.
 * Still accepted by every effect's `theme` prop.
 */
type LegacyPalette = {
  ink: string;
  paper: string;
  accent: string;
  secondary: string;
  muted: string;
};

/** `"light" | "dark"`, or (legacy) a partial palette object. */
type ThemeInput = ThemeMode | Partial<LegacyPalette>;

/** Where the effect draws a backdrop. `"none"` keeps the legacy transparent behaviour. */
type BackgroundInput = "none" | "canvas" | "surface" | (string & {});

/** Props shared by every effect. */
type EffectBaseProps = {
  /** Normalised timeline position, 0 → 1. Values outside are clamped. */
  progress: number;
  /** Light or dark role set. Legacy palette objects are also accepted. */
  theme?: ThemeInput;
  /** Palette id from core/tokens (default "saint-orange"). */
  palette?: PaletteId;
  /** Overrides the palette's accent role. */
  accent?: string;
  /** Font id from core/tokens (sans, serif, mono…) or any CSS font-family. Default inherits. */
  fontFamily?: FontId | (string & {});
  /** "none" (default, transparent), "canvas", "surface", or any CSS colour/gradient. */
  background?: BackgroundInput;
  /** Uniform content scale. Default 1. */
  scale?: number;
  /** Playback speed multiplier on the progress timeline. 2 finishes at the halfway mark. Default 1. */
  speed?: number;
  /** Share of the timeline (0..0.9) before motion starts. Default 0. */
  delay?: number;
  /** Film grain over the backdrop, 0..1 (true = 0.35). Only drawn with a background. */
  grain?: number | boolean;
  /** Dotted grid on the backdrop. Only drawn with a background. */
  grid?: boolean;
  /** Fine-grained role overrides. */
  tokens?: Partial<Roles>;
  style?: React.CSSProperties;
  className?: string;
};

type EffectDefaults = Partial<Omit<EffectBaseProps, "progress" | "style" | "className">>;

const EffectThemeContext = createContext<EffectDefaults>({});

/**
 * Provide defaults (palette, theme, accent, font…) to every effect below.
 * Props set directly on an effect win over the provider.
 */
function EffectTheme({ children, ...value }: EffectDefaults & { children: React.ReactNode }) {
  const parent = useContext(EffectThemeContext);
  return (
    <EffectThemeContext.Provider value={{ ...parent, ...value }}>{children}</EffectThemeContext.Provider>
  );
}

type ResolvedEffect = {
  /** Timeline after speed and delay, 0..1. Use this for motion. */
  t: number;
  /** Raw clamped progress. */
  progress: number;
  mode: ThemeMode;
  palette: PaletteId;
  roles: Roles;
  font?: string;
  background?: string;
  scale: number;
  grain: number;
  grid: boolean;
  style?: React.CSSProperties;
  className?: string;
};

function legacyToRoles(p: Partial<LegacyPalette>): Partial<Roles> {
  const r: Partial<Roles> = {};
  if (p.ink) r.ink = p.ink;
  if (p.paper) {
    r.surface = p.paper;
    r.onAccent = p.paper;
  }
  if (p.accent) r.accent = p.accent;
  if (p.secondary) r.secondary = p.secondary;
  if (p.muted) {
    r.line = p.muted;
    r.tertiary = p.muted;
  }
  return r;
}

/** Apply speed and delay to a normalised progress value. */
function retime(progress: number, speed = 1, delay = 0): number {
  const p = clamp01(progress);
  const d = Math.max(0, Math.min(0.9, delay));
  const s = Math.max(0.05, speed);
  return clamp01(((p - d) / (1 - d)) * s);
}

/** Resolve shared props + context into concrete values. Call at the top of every effect. */
function useEffectProps(props: Omit<EffectBaseProps, "progress"> & { progress: number }): ResolvedEffect {
  const ctx = useContext(EffectThemeContext);
  const themeIn = props.theme ?? ctx.theme;
  const mode: ThemeMode = themeIn === "dark" ? "dark" : "light";
  const legacy = typeof themeIn === "object" ? legacyToRoles(themeIn) : undefined;
  const palette = props.palette ?? ctx.palette ?? DEFAULT_PALETTE;
  const roles = rolesFor(palette in PALETTES ? palette : DEFAULT_PALETTE, mode, props.accent ?? ctx.accent, {
    ...ctx.tokens,
    ...legacy,
    ...props.tokens,
  });
  const bgIn = props.background ?? ctx.background ?? "none";
  const background =
    bgIn === "none" ? undefined : bgIn === "canvas" ? roles.canvas : bgIn === "surface" ? roles.surface : bgIn;
  const grainIn = props.grain ?? ctx.grain ?? 0;
  return {
    t: retime(props.progress, props.speed ?? ctx.speed, props.delay ?? ctx.delay),
    progress: clamp01(props.progress),
    mode,
    palette,
    roles,
    font: fontStack(props.fontFamily ?? ctx.fontFamily),
    background,
    scale: props.scale ?? ctx.scale ?? 1,
    grain: grainIn === true ? 0.35 : grainIn === false ? 0 : clamp01(grainIn),
    grid: props.grid ?? ctx.grid ?? false,
    style: props.style,
    className: props.className,
  };
}

const grainSvg = (seed: number) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.6 -.3'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>`,
  )}")`;
const GRAIN = grainSvg(7);

/** Backdrop with optional grid, soft light and grain. Fills its parent. */
function EffectStage({
  fx,
  children,
  align = "center",
}: {
  fx: ResolvedEffect;
  children: React.ReactNode;
  align?: "center" | "stretch";
}) {
  const { roles, mode } = fx;
  const jitter = Math.floor(fx.progress * 60);
  return (
    <div
      className={fx.className}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: fx.background,
        color: roles.ink,
        fontFamily: fx.font,
        isolation: "isolate",
        ...fx.style,
      }}
    >
      {/* soft key light */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            mode === "dark"
              ? `radial-gradient(120% 90% at 50% 0%, #ffffff0d, transparent 60%)`
              : `radial-gradient(120% 90% at 50% 0%, #ffffff99, transparent 65%)`,
        }}
      />
      {fx.grid && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            backgroundImage: `radial-gradient(${roles.line} 1.1px, transparent 1.4px)`,
            backgroundSize: "22px 22px",
            backgroundPosition: "center",
            maskImage: "radial-gradient(ellipse at center, #000 35%, transparent 85%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, #000 35%, transparent 85%)",
            opacity: mode === "dark" ? 0.9 : 1,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: align === "center" ? "grid" : "block",
          placeItems: "center",
          transform: fx.scale !== 1 ? `scale(${fx.scale})` : undefined,
        }}
      >
        {children}
      </div>
      {fx.grain > 0 && (
        <div
          style={{
            position: "absolute",
            inset: -40,
            pointerEvents: "none",
            backgroundImage: GRAIN,
            backgroundPosition: `${Math.round(hash01(jitter) * 200)}px ${Math.round(hash01(jitter, 3) * 200)}px`,
            opacity: fx.grain * (mode === "dark" ? 0.55 : 0.4),
            mixBlendMode: mode === "dark" ? "screen" : "multiply",
          }}
        />
      )}
    </div>
  );
}

/**
 * Wrap effect output. Without a background this adds nothing (legacy layout);
 * with one it draws an EffectStage. Scale and font are applied either way.
 */
function EffectRoot({
  fx,
  children,
  inline = false,
  align,
}: {
  fx: ResolvedEffect;
  children: React.ReactNode;
  /** Inline effects (text) scale as inline-block instead of block. */
  inline?: boolean;
  align?: "center" | "stretch";
}) {
  // Inline (text) effects return many sibling spans; keep them on one line inside the stage grid.
  if (fx.background)
    return (
      <EffectStage fx={fx} align={align}>
        {inline ? <span style={{ whiteSpace: "pre" }}>{children}</span> : children}
      </EffectStage>
    );
  if (fx.scale === 1 && !fx.font && !fx.style && !fx.className) return <>{children}</>;
  return (
    <span
      className={fx.className}
      style={{
        display: fx.scale === 1 && !fx.style ? "contents" : inline ? "inline-block" : "block",
        fontFamily: fx.font,
        transform: fx.scale !== 1 ? `scale(${fx.scale})` : undefined,
        transformOrigin: "center",
        ...fx.style,
      }}
    >
      {children}
    </span>
  );
}

/* ---- inlined from CompletionCore.tsx (verbatim) ---- */

const clamp = (v: number) =>
  Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
const phase = (p: number, a = 0, b = 1) =>
  clamp((p - a) / Math.max(0.001, b - a));
const smooth = (p: number) => {
  const t = clamp(p);
  return t * t * (3 - 2 * t);
};
const out = (p: number) => 1 - (1 - clamp(p)) ** 3;
const mixN = (a: number, b: number, p: number) => a + (b - a) * p;
const pop = (p: number) => {
  const t = clamp(p);
  return t === 0 ? 0 : t === 1 ? 1 : 1 - Math.exp(-7 * t) * Math.cos(9 * t);
};
const span = (p: number, a: number, b: number) => smooth(phase(p, a, b));
const sequence = (p: number, i: number, n: number, end = 0.8) =>
  out(phase(p, (i * end) / Math.max(1, n), (i * end) / Math.max(1, n) + 0.2));
const boundedCount = (n: number | undefined, fallback = 5, max = 80) =>
  Math.max(0, Math.min(max, Math.round(Number.isFinite(n) ? n! : fallback)));
type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
};
type Point = { x: number; y: number; label?: string };
type Cue = { start: number; end: number; text: string };
type CompletionProps = EffectBaseProps & {
  text?: string;
  items?: string[];
  values?: number[];
  count?: number;
  amount?: number;
  seed?: number;
  children?: React.ReactNode;
  secondary?: React.ReactNode;
  from?: Box;
  to?: Box;
  paths?: string[];
  points?: Point[];
  edges?: [number, number][];
  cues?: Cue[];
  selectedIndex?: number;
  orientation?: "horizontal" | "vertical";
  variant?: string;
  start?: number;
  end?: number;
  intensity?: number;
  radius?: number;
  format?: (n: number) => string;
};
type Context = {
  p: number;
  t: ResolvedEffect["roles"];
  fx: ResolvedEffect;
  id: string;
  props: CompletionProps;
  text: string;
  items: string[];
  n: number;
};
function scene(name: string, render: (c: Context) => React.ReactNode) {
  const Component = (props: CompletionProps) => {
    const fx = useEffectProps(props),
      id = useId().replace(/:/g, "");
    const p = phase(fx.t, props.start ?? 0, props.end ?? 1),
      items = props.items ?? ["01", "02", "03", "04"];
    return (
      <EffectRoot fx={fx}>
        <svg
          viewBox="0 0 640 360"
          width="100%"
          height="100%"
          role="img"
          aria-label={props.text ?? name}
          style={{
            display: "block",
            overflow: "hidden",
            fontFamily: fx.font ?? "inherit",
          }}
        >
          {render({
            p,
            t: fx.roles,
            fx,
            id,
            props,
            text: props.text ?? name,
            items,
            n: boundedCount(props.count, items.length),
          })}
        </svg>
      </EffectRoot>
    );
  };
  Component.displayName = name;
  return Component;
}
function Label({
  children,
  x = 320,
  y = 190,
  size = 44,
  color,
  anchor = "middle",
  opacity = 1,
}: {
  children: React.ReactNode;
  x?: number;
  y?: number;
  size?: number;
  color: string;
  anchor?: "middle" | "start" | "end";
  opacity?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={color}
      opacity={opacity}
      fontWeight={650}
      fontSize={size}
      letterSpacing={-size * 0.035}
    >
      {children}
    </text>
  );
}
const fontSize = (text: string, max = 48) =>
  Math.max(
    16,
    Math.min(max, (520 / Math.max(1, Array.from(text).length)) * 1.7),
  );
function Panel({
  x = 160,
  y = 90,
  w = 320,
  h = 180,
  fill,
  stroke,
  children,
  opacity = 1,
  r = 12,
}: {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  fill: string;
  stroke?: string;
  children?: React.ReactNode;
  opacity?: number;
  r?: number;
}) {
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={Math.max(0, w)}
        height={Math.max(0, h)}
        rx={r}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.5}
      />
      {children}
    </g>
  );
}
function Bars({
  x = 190,
  y = 130,
  w = 260,
  color,
  rows = 3,
  gap = 26,
}: {
  x?: number;
  y?: number;
  w?: number;
  color: string;
  rows?: number;
  gap?: number;
}) {
  return (
    <g fill={color}>
      {Array.from({ length: rows }, (_, i) => (
        <rect
          key={i}
          x={x}
          y={y + i * gap}
          width={w * (i === rows - 1 ? 0.64 : 1)}
          height={8}
          rx={4}
        />
      ))}
    </g>
  );
}
function Check({
  x,
  y,
  color,
  p = 1,
  size = 12,
}: {
  x: number;
  y: number;
  color: string;
  p?: number;
  size?: number;
}) {
  return (
    <path
      d={`M${x - size * 0.65} ${y}l${size * 0.45} ${size * 0.45}l${size * 0.85} ${-size}`}
      fill="none"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - clamp(p)}
    />
  );
}
function Cursor({
  x,
  y,
  color,
  press = 0,
}: {
  x: number;
  y: number;
  color: string;
  press?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${1 - 0.12 * press})`}>
      <path
        d="M0 0L3 29L10 20L19 30L24 26L15 16L27 14Z"
        fill={color}
        strokeWidth={1.5}
      />
    </g>
  );
}
const diamond = "M320 95L405 180L320 265L235 180Z";
function Art({
  children,
  box = { x: 160, y: 90, width: 320, height: 180 },
  text,
  color,
  fill,
}: {
  children?: React.ReactNode;
  box?: Box;
  text: string;
  color: string;
  fill: string;
}) {
  if (children !== undefined)
    return (
      <foreignObject x={box.x} y={box.y} width={box.width} height={box.height}>
        <div
          style={{
            width: "100%",
            height: "100%",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {children}
        </div>
      </foreignObject>
    );
  return (
    <Panel
      x={box.x}
      y={box.y}
      w={box.width}
      h={box.height}
      r={box.radius ?? 12}
      fill={fill}
    >
      <Label
        x={box.x + box.width / 2}
        y={box.y + box.height / 2 + 9}
        size={Math.min(32, (box.width / Math.max(1, text.length)) * 1.4)}
        color={color}
      >
        {text}
      </Label>
    </Panel>
  );
}
function interpolateBox(a: Box, b: Box, p: number): Box {
  return {
    x: mixN(a.x, b.x, p),
    y: mixN(a.y, b.y, p),
    width: mixN(a.width, b.width, p),
    height: mixN(a.height, b.height, p),
    radius: mixN(a.radius ?? 12, b.radius ?? 12, p),
  };
}
const defaultPoints: Point[] = [
  { x: 100, y: 180 },
  { x: 245, y: 85 },
  { x: 245, y: 275 },
  { x: 410, y: 85 },
  { x: 410, y: 275 },
  { x: 550, y: 180 },
];
const defaultEdges: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 5],
];
function Graph({
  points = defaultPoints,
  edges = defaultEdges,
  p,
  color,
  muted,
  selected = -1,
}: {
  points?: Point[];
  edges?: [number, number][];
  p: number;
  color: string;
  muted: string;
  selected?: number;
}) {
  return (
    <g>
      {edges.map(([a, b], i) =>
        points[a] && points[b] ? (
          <path
            key={i}
            d={`M${points[a].x} ${points[a].y}L${points[b].x} ${points[b].y}`}
            stroke={color}
            opacity={selected < 0 || a === selected || b === selected ? 1 : 0.2}
            strokeWidth={3}
            fill="none"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - sequence(p, i, edges.length)}
          />
        ) : null,
      )}
      {points.map((v, i) => (
        <g key={i} opacity={sequence(p, i, points.length)}>
          <circle
            cx={v.x}
            cy={v.y}
            r={13}
            fill={selected < 0 || selected === i ? color : muted}
          />
          {v.label && (
            <Label x={v.x} y={v.y + 32} size={13} color={color}>
              {v.label}
            </Label>
          )}
        </g>
      ))}
    </g>
  );
}
function Waveform({
  x = 180,
  y = 180,
  w = 280,
  h = 60,
  p = 1,
  color,
  values,
}: {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  p?: number;
  color: string;
  values?: number[];
}) {
  const a =
    values ??
    Array.from(
      { length: 45 },
      (_, i) => 0.15 + 0.85 * Math.abs(Math.sin(i * 0.71) * Math.cos(i * 0.29)),
    );
  return (
    <g
      stroke={color}
      strokeLinecap="round"
      strokeWidth={Math.max(1, (w / Math.max(1, a.length)) * 0.48)}
    >
      {a.map((v, i) => {
        const k =
          Math.min(1, Math.abs(Number.isFinite(v) ? v : 0)) *
          h *
          sequence(p, i, a.length, 0.55);
        return (
          <path
            key={i}
            d={`M${x + (i * w) / Math.max(1, a.length - 1)} ${y - k / 2}v${k}`}
          />
        );
      })}
    </g>
  );
}

/* ---- inlined from CompleteDepth.tsx (verbatim) ---- */

const OrbitBurst = scene(
  "Orbit Burst",
  ({ p, t, text, props, items }) => {
    const burst = span(p, 0.7, 1),
      radius = (props.radius ?? 165) * (1 + burst * 3),
      turn = p * Math.PI * 2;
    return (
      <g>
        {items
          .map((item, i) => {
            const a = (i / Math.max(1, items.length)) * Math.PI * 2 + turn,
              z = Math.sin(a),
              s = 0.65 + (0.25 * (z + 1)) / 2;
            return {
              item,
              i,
              x: 320 + Math.cos(a) * radius,
              y: 180 + z * radius * 0.4,
              s,
              z,
            };
          })
          .sort((a, b) => a.z - b.z)
          .map(({ item, i, x, y, s }) => (
            <g
              key={i}
              transform={`translate(${x} ${y}) scale(${s * (1 + burst)}) translate(-320 -180)`}
              opacity={out(phase(p, 0, 0.18)) * (1 - burst)}
            >
              <Art
                box={{ x: 265, y: 145, width: 110, height: 70 }}
                text={props.items ? item : text}
                color={t.onAccent}
                fill={i % 2 ? t.secondary : t.accent}
              />
            </g>
          ))}
      </g>
    );
  },
);
const FloatingToken = scene(
  "Floating Token",
  ({ p, t, text, id, props }) => {
    const q = out(phase(p, 0, 0.25)),
      y = 180 + Math.sin(p * 6.28) * (props.amount ?? 16),
      r = props.radius ?? 56;
    return (
      <g opacity={q}>
        <ellipse
          cx={320}
          cy={280}
          rx={70 - Math.sin(p * 6.28) * 10}
          ry={8}
          fill={t.line}
        />
        <g transform={`translate(320 ${y + 90 * (1 - q)})`}>
          <circle
            r={r + 14}
            fill={t.accent}
            opacity={0.08 + 0.08 * Math.sin(p * 6.28)}
          />
          <circle r={r} fill={t.accent} />
          <circle r={r - 8} fill="none" stroke={t.tertiary} strokeWidth={2} />
          <path d="M0 -25L22 0L0 25L-22 0Z" fill={t.onAccent} />
        </g>
      </g>
    );
  },
);
const CardRise = scene("Card Rise", ({ p, t, text, props, items }) => {
  const q = out(phase(p, 0, 0.5)),
    focus = Math.floor(phase(p, 0.5, 1) * items.length);
  return (
    <g
      transform={`translate(320 ${180 + 290 * (1 - q)}) skewX(${-10 * (1 - q)}) scale(1 ${0.65 + 0.35 * q}) translate(-320 -180)`}
    >
      <Panel
        x={130}
        y={55}
        w={380}
        h={250}
        fill={t.surface}
        stroke={t.accent}
      />
      <Label y={100} size={fontSize(text, 30)} color={t.ink}>
        {text}
      </Label>
      {items.slice(0, 5).map((item, i) => (
        <g key={i}>
          <rect
            x={160}
            y={125 + i * 30}
            width={320}
            height={23}
            rx={5}
            fill={i === Math.min(items.length - 1, focus) ? t.accent : t.line}
          />
          {props.items && (
            <Label
              x={175}
              y={142 + i * 30}
              size={13}
              anchor="start"
              color={i === focus ? t.onAccent : t.ink}
            >
              {item}
            </Label>
          )}
        </g>
      ))}
    </g>
  );
});
const CardFocus = scene("Card Focus", ({ p, t, text, props, items }) => {
  const q = span(p, 0.25, 0.75),
    selected = Math.max(
      0,
      Math.min(items.length - 1, props.selectedIndex ?? 1),
    );
  const order = items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => (a.i === selected ? 1 : 0) - (b.i === selected ? 1 : 0));
  return (
    <g>
      {order.map(({ item, i }) => {
        const chosen = i === selected,
          x = 100 + (i * 440) / Math.max(1, items.length - 1),
          s = chosen ? mixN(0.6, 1.4, q) : 0.6;
        return (
          <g
            key={i}
            transform={`translate(${chosen ? mixN(x, 320, q) : x} 180) scale(${s}) translate(-320 -180)`}
            opacity={chosen ? 1 : 1 - 0.82 * q}
          >
            <Art
              box={{ x: 230, y: 110, width: 180, height: 140 }}
              text={props.items ? item : text}
              color={t.onAccent}
              fill={t.accent}
            />
            {chosen && (
              <path
                d={`M${180 + 280 * phase(p, 0.65, 0.95)} 110l40 140`}
                stroke={t.tertiary}
                strokeWidth={18}
                opacity={Math.sin(phase(p, 0.65, 0.95) * Math.PI) * 0.4}
              />
            )}
          </g>
        );
      })}
    </g>
  );
});
const DepthCallouts = scene(
  "Depth Callouts",
  ({ p, t, text, props, items }) => (
    <g>
      {items.slice(0, 6).map((item, i) => {
        const q = sequence(p, i, items.length, 0.55),
          active = Math.min(items.length - 1, Math.floor(p * items.length)),
          s = mixN(0.2, 1, q);
        return (
          <g
            key={i}
            transform={`translate(320 ${75 + i * 43}) scale(${s}) translate(-320 ${-(75 + i * 43)})`}
            opacity={q}
          >
            <rect
              x={130}
              y={55 + i * 43}
              width={380}
              height={35}
              rx={6}
              fill={i === active ? t.accent : t.surface}
              stroke={t.line}
            />
            <Label
              y={79 + i * 43}
              size={20}
              color={i === active ? t.onAccent : t.ink}
            >
              {props.items ? item : text}
            </Label>
          </g>
        );
      })}
    </g>
  ),
);
const DepthStream = scene(
  "Depth Stream",
  ({ p, t, text, props, items }) => {
    const mode = props.variant ?? "corridor",
      n = Math.max(1, items.length);
    const cards = items
      .map((item, i) => {
        const z = (i / n + p * 0.7) % 1,
          s = 0.25 + z * 0.8;
        return { item, i, z, s };
      })
      .sort((a, b) => a.z - b.z);
    return (
      <g>
        {cards.map(({ item, i, z, s }) => {
          const x =
              mode === "search"
                ? 100 + (i % 3) * 220
                : 320 + (i % 2 ? 1 : -1) * (60 + z * 220),
            y =
              mode === "search"
                ? ((((i * 90 - p * (140 + 50 * (i % 3))) % 420) + 420) % 420) -
                  30
                : 180 + ((i % 3) - 1) * 85 * z;
          return (
            <g
              key={i}
              transform={`translate(${x} ${y}) scale(${s}) translate(-320 -180)`}
              opacity={Math.sin(z * Math.PI) * 0.85}
              style={{
                filter: z < 0.35 ? `blur(${(1 - z) * 2}px)` : undefined,
              }}
            >
              <Panel
                x={225}
                y={125}
                w={190}
                h={110}
                fill={t.surface}
                stroke={t.accent}
              />
              {mode === "mail" ? (
                <path
                  d="M235 137L320 190L405 137"
                  stroke={t.accent}
                  strokeWidth={2}
                  fill="none"
                />
              ) : (
                <>
                  <circle cx={250} cy={150} r={9} fill={t.accent} />
                  <Bars x={270} y={145} w={120} rows={2} color={t.line} />
                </>
              )}
              <Label y={215} size={17} color={t.ink}>
                {props.items ? item : text}
              </Label>
            </g>
          );
        })}
        {mode === "mail" && (
          <g transform={`translate(${-100 + 840 * span(p, .25, .85)} ${210 - 130 * span(p, .25, .85)}) rotate(-12) scale(${.6 + 1.2 * span(p, .25, .85)})`}>
            <path d="M-45 -22L52 0L-45 26L-24 0Z" fill={t.accent} stroke={t.tertiary} strokeWidth={2} strokeLinejoin="round" />
            <path d="M-24 0H52" stroke={t.tertiary} strokeWidth={2} />
          </g>
        )}
      </g>
    );
  },
);
const PhoneTurn = scene("Phone Turn", ({ p, t, text, props, id }) => {
  const q = smooth(phase(p, .06, .86));
  return <foreignObject x={0} y={0} width={640} height={360}>
    <div style={{width:640,height:360,perspective:900,display:'grid',placeItems:'center'}}>
      <div style={{width:148,height:302,position:'relative',transformStyle:'preserve-3d',transform:`rotateY(${180*(1-q)}deg) rotateZ(${-8*(1-q)}deg)`}}>
        {[false,true].map(back=><svg key={String(back)} viewBox="0 0 148 302" width="148" height="302" style={{position:'absolute',inset:0,backfaceVisibility:'hidden',transform:back?'rotateY(180deg) translateZ(4px)':'translateZ(4px)',filter:'drop-shadow(0 8px 8px #00000035)'}}>
          <defs><linearGradient id={`${id}-metal-${back}`}><stop stopColor="#787B80"/><stop offset=".12" stopColor="#E2E3E5"/><stop offset=".5" stopColor="#595C61"/><stop offset=".92" stopColor="#C4C6C9"/><stop offset="1" stopColor="#45474B"/></linearGradient><clipPath id={`${id}-screen`}><rect x={8} y={8} width={132} height={286} rx={23}/></clipPath></defs>
          <rect x={0} y={64} width={3} height={21} rx={1} fill="#505258"/><rect x={0} y={96} width={3} height={31} rx={1} fill="#505258"/><rect x={145} y={84} width={3} height={42} rx={1} fill="#505258"/>
          <rect x={2} y={1} width={144} height={300} rx={29} fill={`url(#${id}-metal-${back})`}/>
          <rect x={5} y={4} width={138} height={294} rx={26} fill={back?'#24262A':'#08090B'} stroke="#777A80" strokeWidth={.5}/>
          {back?<><rect x={13} y={14} width={66} height={72} rx={17} fill="#35373C" stroke="#66686D"/>{[[31,33],[31,65],[60,49]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r={13} fill="#101114" stroke="#8A8C91" strokeWidth={2}/><circle cx={x} cy={y} r={8} fill="#17212C"/><circle cx={x-2} cy={y-2} r={3} fill="#587086" opacity={.65}/></g>)}<circle cx={61} cy={24} r={5} fill="#E4DCC3"/><circle cx={74} cy={165} r={13} fill="#4A4C51"/></>:
          <><g clipPath={`url(#${id}-screen)`}><rect x={8} y={8} width={132} height={286} fill={t.surface}/>{props.children??<><rect x={17} y={61} width={114} height={95} rx={13} fill={t.accent}/><path d="M49 109l18 18 32-39" fill="none" stroke={t.onAccent} strokeWidth={5} strokeLinecap="round"/><rect x={19} y={175} width={78} height={7} rx={3} fill={t.ink}/>{[195,216,237].map(y=><g key={y}><circle cx={25} cy={y} r={5} fill={t.accent}/><rect x={38} y={y-3} width={82} height={6} rx={3} fill={t.line}/></g>)}<text x={74} y={277} textAnchor="middle" fill={t.ink} fontSize={11}>{text}</text></>}</g><rect x={49} y={14} width={50} height={14} rx={7} fill="#08090B"/><circle cx={90} cy={21} r={3} fill="#1B2937"/><path d="M116 34h11v5h-11z" fill={t.ink}/><path d="M108 39v-5m-4 5v-3m-4 3v-2" stroke={t.ink}/><rect x={52} y={286} width={44} height={3} rx={2} fill={t.ink}/></>}
        </svg>)}
        <div style={{position:'absolute',left:70,top:25,width:8,height:252,background:'#74777C',transform:'translateX(74px) rotateY(90deg)',borderRadius:4}}/>
      </div>
    </div>
  </foreignObject>;
});

const CoinDrop = scene("Coin Drop", ({ p, t, text, props }) => {
  const fall = phase(p, 0.1, 0.56),
    bounce = phase(p, 0.56, 1),
    h =
      bounce === 1
        ? 0
        : Math.abs(Math.sin(bounce * Math.PI * 3)) * Math.exp(-4 * bounce) * 75;
  const y = fall < 1 ? 30 + 230 * fall * fall : 260 - h,
    squash = Math.exp(-(((p - 0.56) / 0.025) ** 2)),
    sx = Math.cos(phase(p, 0.05, 0.54) * Math.PI * 4);
  return (
    <g>
      <ellipse
        cx={320}
        cy={300}
        rx={48 + 20 * (1 - h / 75)}
        ry={7}
        fill={t.line}
      />
      <g
        transform={`translate(320 ${y}) rotate(${(props.amount ?? 360) * fall}) scale(${Math.max(0.08, Math.abs(sx)) * (1 + 0.15 * squash)} ${1 - 0.16 * squash})`}
      >
        <circle r={40} fill={t.accent} />
        <circle r={32} fill="none" stroke={t.tertiary} strokeWidth={2} />
        <path d="M0 -19L17 0L0 19L-17 0Z" fill={t.onAccent} />
      </g>
    </g>
  );
});
const LogoPair = scene("Logo Pair", ({ p, t, text, props }) => {
  const q = pop(phase(p, 0, 0.6)),
    beat = span(p, 0.55, 0.8);
  return (
    <g>
      <g transform={`translate(${-300 * (1 - q)} 0)`}>
        <Art
          box={{ x: 150, y: 125, width: 130, height: 110 }}
          text={props.items?.[0] ?? text}
          color={t.onAccent}
          fill={t.accent}
        >
          {props.children}
        </Art>
      </g>
      <g transform={`translate(${300 * (1 - q)} 0)`}>
        <Art
          box={{ x: 360, y: 125, width: 130, height: 110 }}
          text={props.items?.[1] ?? text}
          color={t.ink}
          fill={t.tertiary}
        >
          {props.secondary}
        </Art>
      </g>
      <path
        d="M300 180H340M320 160V200"
        stroke={t.accent}
        strokeWidth={3}
        opacity={beat}
      />
    </g>
  );
});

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
        background: `linear-gradient(140deg, ${hi}, ${roles.accent} 48%, ${mix(roles.accent, roles.secondary, 0.55)})`,
        color: roles.onAccent,
        boxShadow: `0 1px 0 ${alpha("#ffffff", 0.35)} inset, 0 24px 48px -18px ${alpha(roles.shadow, 0.45)}`,
        fontFamily: FONTS.sans,
      }}
    >
      <div style={{ position: "absolute", right: -40, top: -50, opacity: 0.18 }}>
        <Glyph kind={3} size={h * 1.25} color={roles.onAccent} />
      </div>
      <div style={{ position: "absolute", left: 22, top: 18, font: `500 11px ${FONTS.mono}`, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.85 }}>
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
  return <div style={{ width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle at 30% 26%, #ffffffcc, ${c} 55%, ${mix(c, "#000000", 0.25)})` }} />;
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

type LogoPairElementProps = {
  text?: string;
  items?: string[];
  children?: React.ReactNode;
  secondary?: React.ReactNode;
  start?: number;
  end?: number;
  palette?: PaletteId;
  theme?: ThemeMode;
  fontFamily?: FontId | (string & {});
  background?: BackgroundInput;
  grid?: boolean;
  grain?: number | boolean;
  scale?: number;
  speed?: number;
  delay?: number;
  accent?: string;
};

export const LogoPairElement: React.FC<LogoPairElementProps> = ({
  text = "Logo Pair",
  items,
  children,
  secondary,
  start = 0,
  end = 1,
  palette = "saint-orange",
  theme = "dark",
  fontFamily = "sans",
  background = "canvas",
  grid = true,
  grain = 0,
  scale = 1,
  speed = 1,
  delay = 0,
  accent = "",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const elLead = Math.round(durationInFrames * 0.05); // exact 6 at 120 frames
  const elRun = Math.max(1, Math.round(durationInFrames * 0.8)); // exact 96 at 120 frames
  const progress = Math.max(0, Math.min(1, (frame - elLead) / elRun));
  return (
    <div style={{ position: "absolute", inset: 0, ...(background === "none" ? { display: "grid", placeItems: "center" } : {}) }}>
      <LogoPair
        progress={progress}
        theme={theme}
        palette={palette}
        accent={accent || undefined}
        fontFamily={fontFamily}
        background={background}
        grid={grid}
        grain={grain}
        scale={scale}
        speed={speed}
        delay={delay}
        text={text}
        items={items}
        children={children}
        secondary={secondary}
        start={start}
        end={end}
      />
    </div>
  );
};
