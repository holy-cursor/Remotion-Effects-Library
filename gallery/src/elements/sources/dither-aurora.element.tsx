// Remotion Effects Library by Saint (David Adeyemi) · https://effects.davidade.xyz · MIT License

import React, { createContext, useContext, useId, useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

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

/** Map p from [a, b] to [0, 1], clamped. */
const phase = (p: number, a: number, b: number) =>
  clamp01((p - a) / (b - a || 1e-9));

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

/* ---- inlined from dither/blue-noise.ts (verbatim) ---- */

// Generated by scripts/generate-blue-noise.ts. Do not edit by hand.
// 64x64 void-and-cluster blue noise, one byte per cell (rank / 16), base64.
const BLUE_NOISE_64_BASE64 =
  "zm/4kdZU8R2/FqUD5EeIEeE+y/5RMJm4h0/XnPd+IaT/eZE53CbzO8UMZNohqUIUnOZErtkGwDVz" +
  "plwBQGqxTAVbvBaBKM+LYes9dphj+bRYkGkdsNcDbc4Sd2AO3FnRQxzlp1p9EabYhjSWU+2HwVsK" +
  "azN+oluX1Sa7fOCdJYThmDPoZaJGri/Yhc0qwhl11irrmzx29Eky8K9BvDSICpfFZwe3z49NKHP5" +
  "vwdvMvh50Jf1GspD6AqI9TTOVvS5IXutSsQI+W8RVLUN7jqkSQCpUwzJix/An4Qo55Vt9axSLIX2" +
  "SDHvaOSzHEaj4h2sSim1VON3KWuqSGcakA1wPVP7DdR2O4jB555CbYtd0ZPyw4TeYqxV5GMY0lEC" +
  "yCVm2OuhHnabFsICWYzNfmC9jhHeggE8k7b6F8TdsU7HqNmfZ5Al7LQaXCt//CPcsx97MGpBI/Yz" +
  "D5U/u3KmgutGtw8+XL3XVat9PaXrNhDZQFrvZ6fDY9IOf1qXOnn9MIMS0rs4X51P45bTBcSqSwj4" +
  "WuEPvJx7wtlr/g3bMF4YmXONzn8FN/okzeBuJmb+lSXMnC5F+COiTtsq8B2hCWXnRXUa8MkEgTK2" +
  "SnU5ZpmDxESih9ZRGESlgiiYSvOswt8y/SCw5JRjiEYLkcarT7RyBH7YE3WK6DS9jG7OW9q6kyqr" +
  "iktyr/5qEd6R7xnmLWsXuCv6cLPuAlPOsncgiT8NYaBSbkTGFOi6V/UdfAzmOfLCT7LhVQprp0gE" +
  "tkKAH1H4XOMQ2T8hochdJa/MV6jX7nldBzaRYcg55WMK0Vjseta+Cu4keK4wc6Q31kbDhl6oImmP" +
  "Np7K/hnX7ZIv9J3MAb41o49ev4U1935FDok8BJNBzZ++3iaIohuA+J4ut5QiQomo2ZpN0xDsg2Og" +
  "K9sSkz/7Br4feDuEYSRzqwxsO34cas8o8RXjUAGgwHD10GOyJeKARxJ1+1u8NUnBawVP+XLOWTkD" +
  "/2GSJLgA+nCuUOK3fdVK71u2m8hKvedZ1q7pjvlJgLFCcJTVZeUsmh19/1MOZvSqy0AJ643aFIfg" +
  "o8YyEfGEabU0x0faVpMbzDFsDVgsqonTAC72Dok9GJEmTacOu2UGns0orzwZWbZHxjSiwpAvVxiT" +
  "sW0iqlf1Pxpij7Elw5cb6Wx9ojPmRYP2oMfpl2cTQehxU6bbZsD+dNE3hSXsx1T7DXjyjNd36hKL" +
  "bO0e03rpZNdLy3gwmnO33EnleEHXVacH4xTOabQKYCOGPRr5y4GvldUheTGgRAVfwuBxQJIuhWG8" +
  "S6QFOKlc0QFIrD2auyEznwHwvQzQKoECoV4L9y2EQLpYhSKb7b5I3rJ3u08qXhU8uvEM4oGz7xlW" +
  "nNIbs9k54xbLbPeRKOWzhWHgC035f+Jdh0Zm7U+u/DbIi6tvwfCVMPzETzJ7lwRWLpwJ4L/9bYxb" +
  "l8lSK5JCrQP0XncTpo4qgFYevHRPMfsWwHGKqRI/tB7ZohaSaCNy6Uch1A5gHnSmA27fF8fsa8/0" +
  "jXSgSAjRJD9sEt54/M4ziUTD709o/bXhRdUTncl5lyzxNtFpx5P/NnvLOrrYnhC2aJpO2rLqR8+R" +
  "sV84p4UUQWIwHNl8nOqz96G+YA2AZ7fhKZIA0juWCqqF8mcIQ9pVsANY7ilQbgazVPUIRIRZ3jH+" +
  "gTuMF2Y28ieH/0sjt+epx+xYsDNRAYQ3IJg95SGfC1yscrsfXnkpVTi96qMcbuaPpHoVrdGW6SmM" +
  "Y8HzH43JAq4mxeGhfxFVyQd525JUA4JAjhTFddBj2lHKqb9T9nrWNvVJnfHJ5LOTIlmEudA9Ike7" +
  "34U+XRp03akScjyoSnnpXXEJUNi6luGpZcEybtMnt/dk5COmGY/yel0VkDFKxYkX2YEOPWkF/XfU" +
  "L00Qgsj7ZDUP87bWoTVKzZTnvWMX00CX+LAjP20vGkL3DqDyUXULozx9/0iyCSvoz2/drxFopSpS" +
  "wqaMTMsYq+eW9KlZBpHFoGoqUgB+/R5bLQj5iaMbvy+IZfXEg+qUWn60GY/dMM2UWLwv3nKjiEYI" +
  "mif+Vee4buse3C2fX0IBc2Iu3Xco6EV/zI3svmWu4X2bzjdY7X1M4ACfFVC00iThSjbFXK1JFtYF" +
  "imbIOx+17l58wI81EJU4Wn+/cPWOu9scwUOdtFcK+hisPSSaC0C6TWolr9gNaqrIWt12OgRsyJft" +
  "ewH7g+lvm/FNEflZc8gzqQVF3nrO+60Z6QozzyRJoIXrFc+H2aZdcdpQ54tt1RXyxXVElP4eQo4p" +
  "nPyriy8QaLsonWIttTwgwICf45YWUPHRb6EkTAJplEmvhVepe/8HVGs6I3RBLbkHecc0+CanjAKe" +
  "Ibwz03Tvtg9OzV30pFLgQdAaxlPirGLYMAVC03eNHVv2w4e74jrSYPEP5GU2u9SP+MCZ78qK96Ib" +
  "WrGDXzfdTuxgfqEHYjfYfh0/uIAgq41t8IYGcZAPR7GI/KgrvTywDDZgnil8vyGbQ8YWmHUqrU0C" +
  "YhVQI2REvd8TRu+3aMqJC8RN34bAV5jicQrZN/YITK81pf0px+pswV0U3GjqlXjL7hdV9glr3H4o" +
  "sNpI7huD5K564JvqMI5rmswJfxstpjz0G7An+harLPCRxmR7vhjhX9RDf1iVGyx9SJ0CUtUhRW+x" +
  "142qMrlP+YpcCcRnoi7VObgOctMB/jmrWOWU+m3TWZduRJJ1ScFeQhOhVOqSdiSWFbfzOtuy6MqI" +
  "9y+EquGQDT5zS+6VAG8746t9PvNWHIxcyUyugVUjeNIyTK8Rgrgw78kN5tQBgrD/KtIdPrfMUuNt" +
  "AKNSDG0gOrFwwQlbMf3AJMsXX9a+HZYs0xmRynCm+yyXHui53ZYVu2TdJ0jmBH1UtTdooCDgb0mI" +
  "qmf6CYKsNc92jD70p1zfGUzzo9CBYZrleziig+9Va/1LvQ3qRgV90T5lEkhp+IMDnMqOYqPcIJyG" +
  "9FPMOJm/A+MtTKMm8WAd5sJmlcgKesuZKm0bRq0EUrP7J0sUzJ0EqGCBKrjYaar2jaXILqk/6nM4" +
  "/xi/QV7REym4jWIX61h3wZBr10WZtkwn1hpOiv9AY+eLuPAv3IsSa8DddbQ6h+E02p5UjRYwVgnf" +
  "fxrVXL8hU614K5TorXNK3gf1fqE11Q/zGbx8Bob8oXztNbcmpwO+Tw18ZsNC55hZBpAl7VIas2oU" +
  "8zrix7F0OlLtjgykh9YGyfJsCDT8g6UxT88etIxGrVo57skzXQu/klfmctKAON2Vzxakdh85rvRI" +
  "0WXCefZGzXOaXYEe68CeajHNRPNokTtQtIpWxhBkvZNvQPhjKeJzphNq4K9FLGcGmxhM9p8eXfw0" +
  "U/DRgMkve6cNnSyRAK0kvQf/SJUoAbT8el0ZLt6jFM8m45k91OkSqd0GfM2SIsRTniB10vms28Vh" +
  "tS5sykSuhLcHYaIUaeUf/EHKXeaCUdU0p2/QX+VNHqjE6IC5W3vrRHW3HnpJKFzAlk+2C/5/1z/r" +
  "ixNKgTwliN8Q6osFaCHflyr6T5O6Vopw3B2jOe5oi90QOYPFcpQ8CZpBDvwglK0GWvSPsf2GNR3x" +
  "OGpKLJMBvVWdwg1y7EeceD68oe3HSnC+O9oCzzqsCLZNdMYOsiBXu+yjEy7h0GuzVdRvwzRl38Ev" +
  "ZwLKbeOkd9Od5a5f9W4j5GH0pcsAslnPFVR8OY8T5FqlhSjiZO81jfkrhkX2lnokUfmuhVAm9Yws" +
  "oEvvhhWbTdalQBRRyARXH4MRwzmohzYbilQzafEgh/ss2gz1soAcarVLfBeY0hRgqNxwxQNB1Zlk" +
  "QATsvhJ05AS2HMxBeOgjgfCbuiuO7LTOQ3neDtS5otgjv5XTN6thnLdnUZ4vyfcM6cSoQ3e55QdU" +
  "nzHisnENudx6nl+UNcdjfJZb9rURxlgweWT6R3MxY/olmV5HeAZB6H8VTnbjG0N/0yLndkmaOZJY" +
  "Lf5VJ5Q9yh1kjFLzN4kcyytF2q9O+DzcKaE2aZGo3hzSEazYCaePULXpJ/+VbKxc+rgLkL7sApY8" +
  "vgfeYNUUbMsEhdBr8YC0/ROmJcPmV2yq/hSBH54Pv3EB2VD/B0iwhjuWVoLgGsoDgWXBTtIML6BA" +
  "2GpRK8xw/V6LsR99uu+OseEYq0wr13ZE0GJ6m0PuC3jEYuvOhlDzi7B6JcNs8VvF6iC4N2/yPqzZ" +
  "M4n1unHhhCal94etShmlLEH5n000HkhkOMQPpFkFmegbsAAwuJBQMphGK2mpOiDQP+WKN50oAHFF" +
  "+F/AiVUfmRJZIj6YFlTLBzplEePGdunCaQDQd6Xrf5n4cInuyDeGTvrLc9sizeSsBbngFulmmApb" +
  "uBHdfrbZpI4MKaDfdPCy3nvG7WSy8nnD25M1WJcMUYQv8VbCC9YmU98xGapuvC1ejEekYoISbft8" +
  "V5XHTL32pXHKTfwxXBbIdu5ECL47aA6jTQSLLUOXUiC5fPQn0bLilK0VjT9gtAKTu0lh4ArUoQ/i" +
  "F/Y7vE6SN9cIeCqCGEYtlhxmn4c+3lKt0WKQJ8yM9zS25nTbD678YAOoR3EXPV8k4G/6nc08Z9V9" +
  "/COUd+w9b69Wm+kmzBuiQvmr2mfQ7HrUrgnmuiKZM4MY/apGH27TWKAYumsriEHmxo7cpP98zkm4" +
  "LRp19KkpD6NAVrUax48l0AKIaK/vcMFhDjuNswNXOPBHd1r6BW3kwlR25VycDIMoykzqn8x0FjNj" +
  "IlgGvJ4Qh1nljBNW7MWKzvMsZ0v+uXsy3UULU40h4pnuUiicvoQhx6cujs62SyueAb0psuhA/2WP" +
  "OgpV35i2ferMOXEp89Y7r8lGmnQ4XwJ7oN+ECF5C86HDhdcyuE94GcRu/hfaapIP2GY/fw/wiD/X" +
  "kUxywZsD2X73sSVJ9glDm4noTGSYegxpLuO7HK3bQxfDMajXmBBwJ1/9pwDTOKvYhkVhpD33UbMd" +
  "7aZX0q9l+RDNMhxasC3EG2GKyWmnw2AS1LMBwyb9oNAGg07qaryTWedsIL1O27ATP3tmkPdeCDSz" +
  "5AvKLHHihjDHGHIzGn6p84rfd+tLbqg82hA2giL7MqWAPdxXuk2OYvidL4Ej+hCLPvd5kjfvicnn" +
  "KsAcf5vwIpFLgLmfBEicX/KQ4MVUO2gIuT6YENST8nS37VfVsXNQGPWSchU03x8+vwuqXM1LtdEK" +
  "WsYZaEueD1aiQt1RxXHUZPIVW8/4dAu1JESd5yLAUJ8f+4RaJwhOnxePQgWV5c9mK6jugqTGeVPU" +
  "8Dicdiekgi7mpdQtvHLS8m20ETqmAjGa3CePOKrYUW68BnaO7X3bY8E247DNhzHbbsjxXyaiRb8O" +
  "y0NnB+eQahSK5gDbYvKYRwN++x6NPgQukPx7Vu3CdUCyZsUcgi79iVrVphNDLawAdZpDbP5buiGn" +
  "NYC6CXiK5F4i+6s2JLVHxGUyuU4TwnC1XZpO6bB8zGDWJ7mIHVP/hhLwSuSZxhfrMg==";

/* ---- inlined from dither/matrices.ts (verbatim) ---- */

/**
 * Threshold maps for ordered dithering. A cell is inked when the tone at
 * that cell is above its threshold, so a tone of 0.25 inks a quarter of the
 * cells. Thresholds sit halfway between steps, `(rank + 0.5) / cells`, so no
 * tone ever lands exactly on one.
 */

type DitherMatrix = "bayer2" | "bayer4" | "bayer8" | "blue-noise";

const DITHER_MATRICES = [
  "bayer2",
  "bayer4",
  "bayer8",
  "blue-noise",
] as const satisfies readonly DitherMatrix[];

interface ThresholdMap {
  /** Width and height in cells. The map tiles in both directions. */
  readonly size: number;
  /** Row-major thresholds in (0, 1). */
  readonly thresholds: Float32Array;
  /** Row-major ranks, 0 to `size * size - 1` (0 to 255 for blue noise). */
  readonly ranks: Uint8Array;
  /** Distinct thresholds, so `levels` tones fill it from paper to ink. */
  readonly steps: number;
}

const fromRanks = (size: number, ranks: Uint8Array, steps: number) => ({
  ranks,
  size,
  steps,
  thresholds: Float32Array.from(ranks, (rank) => (rank + 0.5) / steps),
});

// Bayer ranks: interleave the bits of (x xor y) and y, least significant
// first, so each 2x2 block of the previous size splits into four.
const bayerRanks = (size: number): Uint8Array => {
  const ranks = new Uint8Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let rank = 0;
      for (let bit = 1; bit < size; bit *= 2) {
        const xBit = Math.floor(x / bit) % 2;
        const yBit = Math.floor(y / bit) % 2;
        rank = rank * 4 + 2 * ((xBit + yBit) % 2) + yBit;
      }
      ranks[y * size + x] = rank;
    }
  }
  return ranks;
};

const decodeBase64 = (value: string): Uint8Array => {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.codePointAt(0) ?? 0);
};

const BAYER_2: ThresholdMap = fromRanks(2, bayerRanks(2), 4);
const BAYER_4: ThresholdMap = fromRanks(4, bayerRanks(4), 16);
const BAYER_8: ThresholdMap = fromRanks(8, bayerRanks(8), 64);

/** 64x64 void-and-cluster blue noise, 256 levels of 16 cells each. */
const BLUE_NOISE_64: ThresholdMap = fromRanks(
  64,
  decodeBase64(BLUE_NOISE_64_BASE64),
  256
);

const getThresholdMap = (matrix: DitherMatrix): ThresholdMap => {
  switch (matrix) {
    case "bayer2": {
      return BAYER_2;
    }
    case "bayer4": {
      return BAYER_4;
    }
    case "bayer8": {
      return BAYER_8;
    }
    case "blue-noise": {
      return BLUE_NOISE_64;
    }
    default: {
      const exhaustive: never = matrix;
      return exhaustive;
    }
  }
};

const wrap = (value: number, size: number) =>
  ((Math.floor(value) % size) + size) % size;

/** The threshold in (0, 1) at cell (x, y). Coordinates wrap. */
const thresholdAt = (matrix: DitherMatrix, x: number, y: number) => {
  const map = getThresholdMap(matrix);
  return map.thresholds[wrap(y, map.size) * map.size + wrap(x, map.size)] ?? 0;
};

/** Whether a cell is inked for a tone in [0, 1]. */
const isInked = (
  matrix: DitherMatrix,
  x: number,
  y: number,
  tone: number
) => tone > thresholdAt(matrix, x, y);

/* ---- inlined from dither/color.ts (verbatim) ---- */

/** Resolve CSS colors only while drawing, never at module import time. */
function readColor(color:string):readonly [number,number,number,number]{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
 const context=canvas.getContext('2d')!;context.fillStyle=color;context.fillRect(0,0,1,1);
 const d=context.getImageData(0,0,1,1).data;return [d[0]/255,d[1]/255,d[2]/255,d[3]/255];
}

/* ---- inlined from dither/aurora-shader.ts (verbatim) ---- */

// Aurora field and simplex helpers adapted from dithercn, MIT. See LICENSE.
const AURORA_FRAGMENT = `
precision highp float;
uniform vec2 res;
uniform float time;
uniform sampler2D thresholds;
uniform float matrixSize;
uniform vec3 paper;
uniform vec3 tip;
uniform vec3 ink;
uniform vec3 peak;
uniform float auroraCurtains;
uniform float auroraDrift;
uniform float auroraFlip;
uniform float auroraGlow;
uniform float auroraHeight;
uniform float auroraIntensity;
uniform float auroraLength;
uniform float auroraMask;
uniform float auroraRays;
uniform float auroraScale;
uniform float auroraShimmer;
uniform float auroraSpread;
uniform float auroraSway;
uniform float auroraTilt;
uniform float auroraTurbulence;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 dither_permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = dither_permute(dither_permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rotate = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    sum += amp * snoise(p);
    p = rotate * p * 2.02 + vec2(11.3, 4.7);
    amp *= 0.5;
  }
  return clamp(0.5 + 0.5 * sum / 0.9375, 0.0, 1.0);
}

float field(vec2 uv, vec2 res, float t) {
  float aspect = res.x / res.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  if (auroraFlip > 0.5) {
    p.y = -p.y;
  }
  float c = cos(auroraTilt);
  float s = sin(auroraTilt);
  p = vec2(c * p.x + s * p.y, -s * p.x + c * p.y) + vec2(0.0, 0.5);
  float x = p.x * auroraScale + t * auroraDrift * 0.04;
  float decayBase = mix(15.0, 2.2, auroraLength);
  float light = 0.0;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    if (fi >= auroraCurtains) {
      break;
    }
    float depth = fi / max(auroraCurtains - 1.0, 1.0);
    float edge = auroraHeight + fi * auroraSpread
      + auroraSway * 0.11 * snoise(vec2(x * 0.55 + fi * 3.1, t * 0.035 + fi * 1.7))
      + auroraTurbulence * 0.05 * snoise(vec2(x * 2.1 - fi * 1.3, t * 0.07 + fi));
    float above = p.y - edge;
    float curtain = above > 0.0
      ? exp(-above * decayBase * (1.0 + fi * 0.4))
      : exp(above * 48.0);
    float bend = snoise(vec2(x * 0.8, t * 0.03 + fi)) * (0.25 + 0.35 * auroraSway);
    float rx = (x + bend) * auroraRays;
    float rays = mix(0.2, 1.0, smoothstep(0.25, 0.75, fbm(vec2(rx + fi * 9.0, t * 0.045 + fi))));
    rays *= 0.75 + 0.25 * snoise(vec2(rx * 3.2, fi * 4.0 + t * 0.02));
    float patch = mix(0.3, 1.0, smoothstep(0.25, 0.7, fbm(vec2(x * 0.45 + fi * 5.0, t * 0.02 + fi * 2.0))));
    float rim = exp(-abs(above) * 34.0) * auroraGlow;
    float haze = above > 0.0 ? exp(-above * 5.0) * 0.09 : exp(above * 14.0) * 0.05;
    light += (curtain * rays + rim * (0.5 + 0.5 * rays) + haze) * patch * mix(1.0, 0.5, depth);
  }
  float ripple = 0.5 + 0.5 * sin(t * 0.8 + p.x * 4.0 + 2.0 * snoise(vec2(p.x * 2.5, t * 0.15)));
  float tone = (1.0 - exp(-light * 1.25)) * auroraIntensity * (1.0 - auroraShimmer * 0.45 * ripple);

  float keep = 1.0;
  if (auroraMask > 2.5) {
    keep = smoothstep(0.0, 0.22, uv.x) * (1.0 - smoothstep(0.78, 1.0, uv.x));
  } else if (auroraMask > 1.5) {
    keep = smoothstep(0.02, 0.4, uv.y);
  } else if (auroraMask > 0.5) {
    keep = (1.0 - smoothstep(0.6, 0.98, uv.y));
  }
  return tone * keep;
}

void main(){
 vec2 uv=gl_FragCoord.xy/res;
 float tone=clamp(field(uv,res,time),0.0,1.0)*4.0;
 float threshold=texture2D(thresholds,(mod(floor(gl_FragCoord.xy),matrixSize)+.5)/matrixSize).r;
 float level=floor(tone)+step(threshold,fract(tone));
 vec3 color=paper;
 if(level>.5)color=mix(paper,tip,.3);
 if(level>1.5)color=mix(paper,tip,.7);
 if(level>2.5)color=ink;
 if(level>3.5)color=peak;
 gl_FragColor=vec4(color,1.0);
}
`;

/* ---- inlined from DitherAurora.tsx (verbatim) ---- */

type DitherAuroraProps=EffectBaseProps & {
 color?:string;tipColor?:string;skyColor?:string;curtains?:number;height?:number;spread?:number;sway?:number;
 turbulence?:number;rays?:number;length?:number;glow?:number;tilt?:number;drift?:number;
 direction?:'up'|'down';mask?:'none'|'top'|'bottom'|'edges';matrix?:DitherMatrix;cell?:number;
 animate?:boolean;seconds?:number;stillTime?:number;intensity?:number;shimmer?:number;foldScale?:number;
};
const bounded=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x));
type Engine={gl:WebGLRenderingContext;program:WebGLProgram;buffer:WebGLBuffer;texture:WebGLTexture;vertex:WebGLShader;fragment:WebGLShader};
/** Original dithercn curtain field with a synchronous progress-driven renderer. */
function DitherAurora(props:DitherAuroraProps){
 const fx=useEffectProps(props),canvas=useRef<HTMLCanvasElement>(null),engine=useRef<Engine|null>(null);
 const cell=bounded(props.cell??2,1,8),width=Math.floor(640/cell),height=Math.floor(360/cell);
 useLayoutEffect(()=>{
  const gl=canvas.current?.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
  if(!gl)throw new Error('Dither Aurora requires WebGL. Enable hardware acceleration.');
  const compile=(type:number,source:string)=>{const shader=gl.createShader(type)!;gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const error=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw new Error(error??'Aurora shader compile failed');}return shader;};
  const vertex=compile(gl.VERTEX_SHADER,'attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}');
  const fragment=compile(gl.FRAGMENT_SHADER,AURORA_FRAGMENT),program=gl.createProgram()!;
  gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)??'Aurora link failed');
  const buffer=gl.createBuffer()!,texture=gl.createTexture()!;
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  engine.current={gl,program,buffer,texture,vertex,fragment};
  return()=>{gl.deleteBuffer(buffer);gl.deleteTexture(texture);gl.deleteProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);engine.current=null;};
 },[]);
 useLayoutEffect(()=>{
  const e=engine.current;if(!e)return;const {gl,program,buffer,texture}=e;
  gl.viewport(0,0,width,height);gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const map=getThresholdMap(props.matrix??'bayer8'),data=Uint8Array.from(map.thresholds,v=>Math.round(v*255));
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,map.size,map.size,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  const at=(name:string)=>gl.getUniformLocation(program,name),set=(name:string,v:number)=>gl.uniform1f(at(name),v);
  gl.uniform1i(at('thresholds'),0);gl.uniform2f(at('res'),width,height);set('matrixSize',map.size);
  set('time',props.animate===false?(props.stillTime??4):fx.t*(props.seconds??16));
  for(const [name,color] of Object.entries({paper:props.skyColor??fx.roles.canvas,tip:props.tipColor??fx.roles.tertiary,ink:props.color??fx.roles.accent,peak:fx.roles.ink})){
    const c=readColor(color);gl.uniform3f(at(name),c[0],c[1],c[2]);
  }
  const uniforms={auroraCurtains:Math.round(bounded(props.curtains??3,1,6)),auroraHeight:bounded(props.height??.42,0,1),auroraSpread:bounded(props.spread??.11,0,.5),auroraSway:bounded(props.sway??1,0,3),auroraTurbulence:bounded(props.turbulence??.6,0,2),auroraRays:bounded(props.rays??8,1,32),auroraLength:bounded(props.length??.45,0,1),auroraGlow:bounded(props.glow??.9,0,2),auroraTilt:bounded(props.tilt??-8,-45,45)*Math.PI/180,auroraDrift:bounded(props.drift??.5,-2,2),auroraFlip:props.direction==='down'?1:0,auroraMask:{none:0,top:1,bottom:2,edges:3}[props.mask??'edges'],auroraIntensity:bounded(props.intensity??.95,0,1),auroraShimmer:bounded(props.shimmer??.2,0,1),auroraScale:bounded(props.foldScale??1,.1,5)};
  for(const [name,v] of Object.entries(uniforms))set(name,v);
  gl.drawArrays(gl.TRIANGLES,0,6);gl.flush();
 });
 return <EffectRoot fx={fx}><canvas ref={canvas} width={width} height={height} aria-label="Dithered aurora curtains" style={{width:'100%',height:'100%',imageRendering:'pixelated',objectFit:'fill'}}/></EffectRoot>;
}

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

type DitherAuroraElementProps = {
  cell?: number;
  matrix?: "bayer2" | "bayer4" | "bayer8" | "blue-noise";
  animate?: boolean;
  seconds?: number;
  color?: string;
  tipColor?: string;
  curtains?: number;
  height?: number;
  spread?: number;
  sway?: number;
  turbulence?: number;
  rays?: number;
  length?: number;
  glow?: number;
  tilt?: number;
  drift?: number;
  direction?: "up" | "down";
  mask?: "none" | "top" | "bottom" | "edges";
  intensity?: number;
  shimmer?: number;
  foldScale?: number;
  stillTime?: number;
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

export const DitherAuroraElement: React.FC<DitherAuroraElementProps> = ({
  cell = 2,
  matrix = "bayer8",
  animate = true,
  seconds = 16,
  color = "#FB7501",
  tipColor = "#FAD889",
  curtains = 3,
  height = 0.42,
  spread = 0.11,
  sway = 1,
  turbulence = 0.6,
  rays = 8,
  length = 0.45,
  glow = 0.9,
  tilt = -8,
  drift = 0.5,
  direction = "up",
  mask = "edges",
  intensity = 0.95,
  shimmer = 0.2,
  foldScale = 1,
  stillTime = 4,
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
      <DitherAurora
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
        cell={cell}
        matrix={matrix}
        animate={animate}
        seconds={seconds}
        color={color || undefined}
        tipColor={tipColor || undefined}
        curtains={curtains}
        height={height}
        spread={spread}
        sway={sway}
        turbulence={turbulence}
        rays={rays}
        length={length}
        glow={glow}
        tilt={tilt}
        drift={drift}
        direction={direction}
        mask={mask}
        intensity={intensity}
        shimmer={shimmer}
        foldScale={foldScale}
        stillTime={stillTime}
      />
    </div>
  );
};
