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

/* ---- inlined from CompleteTransitions.tsx (verbatim) ---- */

// Landmarks live in world coordinates, so the entire set follows the camera.
const CameraSet = ({color, accent}: {color: string; accent: string}) => <g>
  <path d="M-640 45H1280M-640 315H1280M45 -360V720M595 -360V720" fill="none" stroke={color} strokeWidth={2}/>
  {[-160,65,500,735].map((x,i)=><g key={x}><rect x={x} y={i%2?230:65} width={75} height={60} rx={8} fill="none" stroke={accent} strokeWidth={2}/><circle cx={x+38} cy={i%2?260:95} r={9} fill={color}/></g>)}
  <path d="M130 330h380M180 22h280" stroke={color} strokeWidth={3}/>
</g>;

const CameraMove = scene("Camera Move", ({ p, t, text, props }) => {
  const q = smooth(p),
    a = props.from ?? { x: -90, y: 25, width: 1.8, height: 1.8 },
    b = props.to ?? { x: 0, y: 0, width: 1, height: 1 };
  return (
    <g
      transform={`translate(${320 + mixN(a.x, b.x, q)} ${180 + mixN(a.y, b.y, q)}) rotate(${(props.amount ?? 15) * (1 - q)}) scale(${mixN(a.width, b.width, q)} ${mixN(a.height, b.height, q)}) translate(-320 -180)`}
    >
      <CameraSet color={t.line} accent={t.secondary}/>
      <Art text={text} color={t.onAccent} fill={t.accent}>
        {props.children}
      </Art>
    </g>
  );
});
const FadeEnvelope = scene("Fade Envelope", ({ p, t, text, props }) => (
  <g opacity={out(phase(p, 0, 0.2)) * (1 - span(p, 0.75, 1))}>
    <Art text={text} color={t.onAccent} fill={t.accent}>
      {props.children}
    </Art>
  </g>
));
const WorldSlide = scene("World Slide", ({ p, t, text, props }) => {
  const q = span(p, 0.15, 0.9),
    horizontal = props.orientation === "horizontal";
  return (
    <g
      transform={`translate(${horizontal ? -640 * q : 0} ${horizontal ? 0 : -360 * q})`}
    >
      <Art
        box={{ x: 0, y: 0, width: 640, height: 360, radius: 0 }}
        text={text}
        color={t.onAccent}
        fill={t.accent}
      >
        {props.children}
      </Art>
      <g
        transform={`translate(${horizontal ? 640 : 0} ${horizontal ? 0 : 360})`}
      >
        <Art
          box={{ x: 0, y: 0, width: 640, height: 360, radius: 0 }}
          text={text}
          color={t.ink}
          fill={t.tertiary}
        >
          {props.secondary}
        </Art>
      </g>
    </g>
  );
});
const GlyphZoom = scene("Glyph Zoom", ({ p, t, text, props }) => {
  const q = span(p, 0.2, 0.9),
    scale = Math.exp(q * 5.8),
    glyph = props.items?.[0] ?? "O";
  return (
    <g>
      <rect width={640} height={360} fill={t.accent} />
      <g
        transform={`translate(320 180) scale(${scale}) translate(${-320 - 55 * q} -180)`}
      >
        <CameraSet color={t.tertiary} accent={t.surface}/>
        <Label y={225} size={160} color={t.surface}>
          {glyph}
        </Label>
      </g>
      <g opacity={span(p, 0.82, 1)}>
        <Art
          box={{ x: 0, y: 0, width: 640, height: 360, radius: 0 }}
          text={text}
          color={t.ink}
          fill={t.surface}
        >
          {props.children}
        </Art>
      </g>
    </g>
  );
});
const CardExpand = scene("Card Expand", ({ p, t, text, props }) => {
  const q = span(p, 0.2, 0.86),
    box = interpolateBox(
      props.from ?? { x: 215, y: 115, width: 210, height: 130, radius: 16 },
      props.to ?? { x: 0, y: 0, width: 640, height: 360, radius: 0 },
      q,
    );
  return (
    <g
      transform={`rotate(${(props.amount ?? -9) * (1 - q)} ${box.x + box.width / 2} ${box.y + box.height / 2})`}
    >
      <Art box={box} text={text} color={t.onAccent} fill={t.accent}>
        {props.children}
      </Art>
    </g>
  );
});
const FormFlip = scene("Form Flip", ({ p, t, text, props }) => {
  const q = span(p, 0.35, 0.75),
    sx = Math.cos(q * Math.PI),
    back = q > 0.5;
  return (
    <g
      transform={`translate(320 180) scale(${Math.abs(sx)} 1) translate(-320 -180)`}
    >
      <Panel
        x={145}
        y={65}
        w={350}
        h={230}
        fill={back ? t.accent : t.surface}
        stroke={t.accent}
      />
      {back ? (
        <g>
          <Check
            x={320}
            y={145}
            p={phase(p, 0.62, 0.84)}
            size={28}
            color={t.onAccent}
          />
          <Label y={215} size={fontSize(text, 28)} color={t.onAccent}>
            {text}
          </Label>
        </g>
      ) : (
        <g>
          <Label x={175} y={107} size={22} anchor="start" color={t.ink}>
            {text}
          </Label>
          <Bars x={175} y={140} w={290} color={t.line} />
          <rect
            x={175}
            y={235}
            width={150}
            height={28}
            rx={6}
            fill={t.accent}
          />
        </g>
      )}
    </g>
  );
});
const ProjectorReveal = scene(
  "Projector Reveal",
  ({ p, t, text, id, props }) => {
    const slit = span(p, 0, 0.25),
      beam = span(p, 0.22, 0.65);
    return (
      <g>
        <defs>
          <linearGradient id={id}>
            <stop stopColor={t.accent} stopOpacity={0.6} />
            <stop offset="1" stopColor={t.accent} stopOpacity={0.03} />
          </linearGradient>
          <clipPath id={`${id}-c`}>
            <path
              d={`M90 175L${90 + 500 * beam} ${175 - 135 * beam}V${185 + 135 * beam}L90 185Z`}
            />
          </clipPath>
        </defs>
        <rect
          x={75}
          y={mixN(100, 167, slit)}
          width={12}
          height={mixN(160, 26, slit)}
          rx={3}
          fill={t.accent}
        />
        <path
          d={`M90 175L${90 + 500 * beam} ${175 - 135 * beam}V${185 + 135 * beam}L90 185Z`}
          fill={`url(#${id})`}
        />
        <g clipPath={`url(#${id}-c)`}>
          <Label x={350} size={fontSize(text, 44)} color={t.ink}>
            {text}
          </Label>
        </g>
      </g>
    );
  },
);
const ChartTipZoom = scene("Chart Tip Zoom", ({ p, t, props }) => {
  const values = props.values ?? [0.1, 0.25, 0.18, 0.5, 0.35, 0.6, 0.55, 0.86],
    n = values.length;
  if (!n) return null;
  const points = values.map((v, i) => [
    60 + (i * 520) / Math.max(1, n - 1),
    280 - clamp(v) * 210,
  ]);
  const q = out(phase(p, 0, 0.55)),
    zoom = span(p, 0.6, 1),
    last = points[n - 1],
    s = mixN(1, 5, zoom);
  return (
    <g
      transform={`translate(${mixN(last[0], 320, zoom) - last[0] * s} ${mixN(last[1], 180, zoom) - last[1] * s}) scale(${s})`}
    >
      <path d="M60 50V280H590" stroke={t.line} fill="none" />
      {[80,130,180,230].map(y=><path key={y} d={`M60 ${y}H590`} stroke={t.line} strokeDasharray="3 7"/>)}
      {[60,190,320,450,580].map(x=><path key={x} d={`M${x} 50V288`} stroke={t.line}/>)}
      <path
        d={points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ")}
        stroke={t.accent}
        strokeWidth={4}
        fill="none"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - q}
      />
      <circle
        cx={last[0]}
        cy={last[1]}
        r={5}
        fill={t.ink}
        opacity={phase(p, 0.5, 0.6)}
      />
    </g>
  );
});
const TelevisionReveal = scene("Television Reveal", ({p,t,text,props,id}) => {
  const q=span(p,.08,.8), pan=props.variant==='continue'?span(p,.82,1)*230:0;
  return <g transform={`translate(320 ${180-pan}) scale(${mixN(2.7,1,q)}) translate(-320 -180)`}>
    <path d="M-300 306H940M80 -150V306M560 -150V306" stroke={t.line} strokeWidth={2}/>
    <rect x={20} y={236} width={46} height={70} fill={t.tertiary}/><path d="M43 236v-56m0 22q-30-20-17-35m17 17q30-21 24-40" fill="none" stroke={t.accent} strokeWidth={5}/>
    <rect x={579} y={109} width={110} height={80} fill={t.surface} stroke={t.line}/>
    <ellipse cx={320} cy={308} rx={212} ry={9} fill="#000000" opacity={.16}/>
    <path d="M173 269l-19 35h31l10-35M445 269l19 35h-31l-10-35" fill="#222326"/>
    <rect x={106} y={65} width={428} height={210} rx={7} fill="#151619" stroke="#55575B" strokeWidth={2}/>
    <rect x={112} y={71} width={416} height={195} rx={2} fill="#050506"/>
    <defs><clipPath id={`${id}-tv`}><rect x={116} y={75} width={408} height={187} rx={1}/></clipPath></defs>
    <g clipPath={`url(#${id}-tv)`}><Art box={{x:116,y:75,width:408,height:187,radius:0}} text={text} color={t.onAccent} fill={t.accent}>{props.children}</Art></g>
    <path d="M113 72H527" stroke="#FFFFFF" strokeOpacity={.22}/><circle cx={320} cy={270} r={1.5} fill={t.accent}/>
  </g>;
});

// One continuous distance clock: cut at the bottom edge and resume at the
// same x at the top of the next shot, with no easing or pause at the join.
const LineMatchCut = scene("Line Match Cut", ({p,t,text,props}) => {
  const points = [[100,70],[220,70],[320,160],[440,70],[540,70],[540,360]];
  const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1]));
  const firstLength=lengths.reduce((a,b)=>a+b,0);
  const distance=p*(firstLength+360), second=distance>=firstLength;
  let remaining=distance, tip=points[0];
  for(let i=0;i<lengths.length;i++) {
    const f=clamp(remaining/lengths[i]);
    tip=[mixN(points[i][0],points[i+1][0],f),mixN(points[i][1],points[i+1][1],f)];
    remaining-=lengths[i];
    if(remaining<=0) break;
  }
  if(second) tip=[540,distance-firstLength];
  return <g>
    <rect width={640} height={360} fill={second?t.ink:t.canvas}/>
    {second ? <>
      {props.secondary??<Label x={285} y={200} size={32} color={t.canvas}>{text}</Label>}
      <path d={`M540 0V${tip[1]}`} fill="none" stroke={t.accent} strokeWidth={5}/>
    </> : <>
      {props.children??<Label y={220} color={t.ink} size={fontSize(text,38)}>{text}</Label>}
      <path d="M100 70H220L320 160L440 70H540V360" fill="none" stroke={t.line} strokeWidth={4}/>
      <path d="M100 70H220L320 160L440 70H540V360" fill="none" stroke={t.accent} strokeWidth={5} pathLength={firstLength} strokeDasharray={`${firstLength} ${firstLength}`} strokeDashoffset={firstLength-distance}/>
    </>}
    <circle cx={tip[0]} cy={tip[1]} r={6} fill={t.accent}/>
  </g>;
});

const GridPress = scene("Grid Press", ({p,t,text,props}) => {
  const squeeze=span(p,.05,.35), half=mixN(220,85,squeeze);
  return <g>
    <path d={`M${320-half} 30V330M${320+half} 30V330M30 115H610M30 245H610`} fill="none" stroke={t.accent} opacity={.6}/>
    {props.children?<g transform={`translate(320 180) scale(${1-squeeze*.5}) translate(-320 -180)`}>{props.children}</g>:<Label y={194} size={32*(1-squeeze*.5)} color={t.ink}>{text}</Label>}
  </g>;
});

const BadgeHandoff = scene("Badge Handoff", ({ p, t, text, props }) => {
  const q = span(p, 0.2, 0.85),
    x = mixN(320, 470, q),
    y = mixN(180, 126, q),
    r = mixN(60, 14, q);
  return (
    <g>
      <g opacity={q}>
        <Panel
          x={130}
          y={90}
          w={380}
          h={180}
          fill={t.surface}
          stroke={t.line}
        />
        <circle cx={175} cy={130} r={20} fill={t.tertiary} />
        <Label x={210} y={137} anchor="start" size={24} color={t.ink}>
          {text}
        </Label>
        <Bars x={165} y={185} w={300} color={t.line} />
      </g>
      <circle cx={x} cy={y} r={r} fill={t.accent} />
      <Check
        x={x}
        y={y}
        p={span(p, 0.35, 0.6)}
        size={r * 0.7}
        color={t.onAccent}
      />
    </g>
  );
});
const BubbleExpand = scene("Bubble Expand", ({ p, t, text, props }) => {
  const q = span(p, 0.2, 0.9),
    box = interpolateBox(
      props.from ?? { x: 360, y: 200, width: 180, height: 65, radius: 24 },
      props.to ?? { x: 0, y: 0, width: 640, height: 360, radius: 0 },
      q,
    );
  return (
    <g>
      <path
        d={`M${box.x + box.width - 30} ${box.y + box.height - 3}l${22 * (1 - q)} ${18 * (1 - q)}l${-3 * (1 - q)} ${-24 * (1 - q)}Z`}
        fill={t.accent}
      />
      <Art box={box} text={text} color={t.onAccent} fill={t.accent}>
        {props.children}
      </Art>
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

type WorldSlideElementProps = {
  text?: string;
  children?: React.ReactNode;
  secondary?: React.ReactNode;
  orientation?: "vertical" | "horizontal";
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

export const WorldSlideElement: React.FC<WorldSlideElementProps> = ({
  text = "World Slide",
  children,
  secondary,
  orientation = "vertical",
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
      <WorldSlide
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
        children={children}
        secondary={secondary}
        orientation={orientation}
        start={start}
        end={end}
      />
    </div>
  );
};
