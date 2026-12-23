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

/* ---- inlined from dither/world-land.ts (verbatim) ---- */

/**
 * A compact land mask of the world, shared by the dither globe and the dot
 * map. Rasterised from Natural Earth's 1:50m land polygons (public domain,
 * naturalearthdata.com) onto a 480 by 240 equirectangular grid, 0.75° per
 * cell, then run-length encoded. No network fetch: the whole mask is this
 * 3.8 KB string.
 */

/** A place on Earth: latitude (north positive), longitude (east positive), in degrees. */
type LatLon = readonly [lat: number, lon: number];

/** Columns of the mask, from 180°W eastwards. */
const LAND_COLUMNS = 480;
/** Rows of the mask, from 90°N southwards. */
const LAND_ROWS = 240;

// Runs alternate ocean, land, ocean… in row-major order. Each character is a
// run length in base 64; "_" adds 63 and continues the same run.
const RUNS =
  "______________________________________________________________________h42C21O11S______J41R56211Z21______CW6s1B_____r731322I4_4_O292i7___ZA1J9ym21C_P9___I3CA3CA_1fC_a72211___428524452G3_6j21622_e7___04U21AB_3k553_g3__s5R36FB_221k2_32i7__n45442521664T28s_j9a23KX1__DF74232GTq11_c5aXW71232__53R21614Vo_b5aX__eBL11146kl_b5X14U21e2_zE846435341CSj_b4I2Cq58__F81D144722551725Rh_b4I531232_1E7_x44I62425MO21f_a5H522281z419E_7411lIB45ON12Z23-131Y4D82B1_01S27qMN2DL75892EHgyBc2981_qnX5C11155J5244749BI22ZvKL1F5562__03B12G_71433A3341335A9J21Wu21SJ221221A26231__FF_45146541927633AGS_0Y534V3__LF_B1YCDDQ_1a422X2__T624_b12D917BPO1cS36221a1__J1A5_i12E933DJKDaD3D7__z648_h147GIGOCXD5D322__yQ_Y36CAIFO9YF4G2__-P_X71H514ID_3F4___KL_YB2H4MB_2F4___11KK_YH127VA_0G6__-2ER_WL9U8_1G6__r523CUH144_5MBX2_2H654__g9732aB32EyNA62_TIC__a1684k218LwLE34_T4388__WO4r4OwLK_D2E247A__UN5r322N21tLK_B5G12621421__SN8o2WzGK_B5E3356__UO9l112Y-DM_B4E2339__TP8_O11_26P_5315D311C__RQ9_R_14T_2443D231431__UQ6_Q12_15U-544A__q21H5_W_13Vz5374__u12H4_Y_03U-3484__u12I2_a_01T21_663__w12I1_a11_R31_626__x23_u21_EC2_D__y32_v31_A2386_7___022_y21_71687_2___421_z_916811213_4___131_-_F_Lq111F4_p42_z_H1112_Fh244E6_o__5_F14_HJ1M433D6_p__6_C23_KI4J615C5_p72_y_A52_LD244HEB5_o85_v_9_JGA45EH96_l86_w_9_JG81246CI96_fG1_z_8_JGD54C557A7_cE1__0_5_NDB16437132R7_bE2_-_4_OCB27244113V5_Q38G2__0_3_OCB282444V5_P3143H2__0_2_PCL1644T7_MA4F3__2z11_PBI3835T7_N95D3__3z_R217E152926U5_S64B4__4y_V18DP1323_o8495__5z_U16FY_n946116__6x_VMT23_m9359__At_WNY_nF7__Fp_WQW_pC221__Kn_WV92H_qC2__Mm_WY66D_rC1__O22g_Xa4A331_t__b23W1116_Xc1__A__c22O2583_W_E3_X__c21NH2_V_F4_V__e22JJ2_Ty1K3_U__e33HK3_Q_03I4_S__g23GL2_Q_03J612_L__i22GL2_P_23IA_J__k14E_l_34J51E_7__k15D_l_43J43E_441__j14C_k_54RD_332__pBJ5_L_74RD_052__pBM4_J_83SCT1T___0AB3B3_G_93RE31J7L22___2B95D3_F_93PJJ7J41_-1_3C84M1_9_94NKIAG52_z1_5B74K4_8_95MKGCG42___6C18D141231121_4_94KMFEF41F1__vH_Y_A4IODFGJ2__wF_X_B5FQCG31DH3__y427_X_B5DSAI22EG3___4C_R_C4CT9NFF2___6C_P_F29X8OEG1___8A_Q_F26Z8OFF111___A6_Q_G13d7O22BF1___D4G1_A_Hg7O23AK1___93F1_D_EA1X5Q149K1___A3B9_8_F46X5P256J121___A3A51812_2_OY4P182N1___D241451E_0_NY321N271N121___C5121L_0_MZ231N2X2___E23P-_Ke3N2T6___IQ-_Je3O1V4___JQ_0I2xg2O3J291___LWwD7w_63H4___UXw4519v_0434F5___UY_Iq_1334E5___VZ_Io_3423D6___Ua_In_5422B8___Tc_Hl_842299___Sd_Hk_A49D314131___De_Gk_B67C7151___Dg_Ej_D58BJ1___6l_Ai_F57A3212B4___4m_Ag_G5215843E342__-o_7f_I75844E236__xt_3d_K581234452313E__tv_3c_L4I212GD__rw_3a_N3I131IC81__hz_0a_O2hB34__iz_1Z_Q3fCA1__ey_0a_Q8ZB__qy_1Z_V5W823__qw_2Y_e32252I443__pw_2Z_h152T3E1__au_3Z_i141W2__ot_4a_____8r_5a_v1E1__-p_6aB1_j872__zo_6bB2_i872__zo_6bA3_h882__-n_5cA3_b42884__zm_5c85_aG75__-k_5b76_bH65___1i_5a77_Y11K36___2h_5Y97_YWg1__Mf_6XA7_YW___2f_7VB6_YX___2f_7UC6_Wb___0e_9SD6_TfL1__fc_ATB6_RjL1__dd_BSB6_Pm__yc_CSB6_Pn__xY_GSB5_Po__xV_JSB5_Pq__vU_LPE3_Rp__vT_MO_jq__uT_MO_ir__tU_MO_jq__tU_NM_kr__sT_PL_lq__sS_RJ_mp__sT_RI_np__sR_UG_po__tQ_UF_qH5S__tP_VE_rDCO__tP_WC_tBF31I__uO_Y5_z6K21J__uJ31___d3P11G__uL____9FV2__OL____AEW1__NM____AEX2__LL____CAa311__IK____H122b5__IF_____04__KF_____13__JC13____O1a122__LB____S5V3__N11B____S3V4__N11B____S2V4__PB____z4__QB____x4__S9____y5__QA____y5__SA_______TB_______QC_______RB__u1____a8_______U8_______W7_______W7_______X214_______X223_______Y6_______Z211___________________________________________________________________________________________Z4_______V4_______Y3_______Z211__O8r15856K613___G113__Q11Bae13111V___A2__LV11F_O___7211__EcB_Z31__q327__236dA_l__f15318_b131Ll7_s__e14418_92CM253u4_u18__U918_341A1_R5__6_v4W538_3_g3__7_s1248112B1527By_l1__811_N313Qsx___r_L1C13732Dqw___q_Dq1ny___q_322_fs____1_5_Uz____6qA2_cq____C41m_Z16c7B____Fg5A_WE3P9D____8_3_YD162CAM___y_5_ZH487J____8x_uW____Jy_uG84____Nu_z6____mW_______DB3H_______m2____________________________________________________r";

const ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";

let decoded: Uint8Array | null = null;

/** The mask as one byte per cell, 1 for land, row-major from the north-west corner. Decoded once. */
const landMask = (): Uint8Array => {
  if (decoded) {
    return decoded;
  }
  const mask = new Uint8Array(LAND_COLUMNS * LAND_ROWS);
  let at = 0;
  let land = false;
  let run = 0;
  for (const char of RUNS) {
    const value = ALPHABET.indexOf(char);
    run += value;
    if (value === 63) {
      continue;
    }
    if (land) {
      mask.fill(1, at, at + run);
    }
    at += run;
    run = 0;
    land = !land;
  }
  decoded = mask;
  return mask;
};

const wrap = (value: number, size: number) => ((value % size) + size) % size;

/** Whether the mask cell under a latitude and longitude is land. */
const isLand = (lat: number, lon: number): boolean => {
  const column = wrap(
    Math.floor(((lon + 180) / 360) * LAND_COLUMNS),
    LAND_COLUMNS
  );
  const row = Math.min(
    LAND_ROWS - 1,
    Math.max(0, Math.floor(((90 - lat) / 180) * LAND_ROWS))
  );
  return landMask()[row * LAND_COLUMNS + column] === 1;
};

/**
 * Land coverage around a point, 0 to 1, blended from the four nearest
 * cells. Thresholding it at 0.5 gives smoother coastlines than `isLand`
 * when the mask is drawn larger than its own resolution.
 */
const landCoverage = (lat: number, lon: number): number => {
  const mask = landMask();
  const x = ((lon + 180) / 360) * LAND_COLUMNS - 0.5;
  const y = Math.min(
    LAND_ROWS - 1,
    Math.max(0, ((90 - lat) / 180) * LAND_ROWS - 0.5)
  );
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const y1 = Math.min(LAND_ROWS - 1, y0 + 1);
  const at = (column: number, row: number) =>
    mask[row * LAND_COLUMNS + wrap(column, LAND_COLUMNS)] ?? 0;
  const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx;
  const bottom = at(x0, y1) * (1 - fx) + at(x0 + 1, y1) * fx;
  return top * (1 - fy) + bottom * fy;
};

/* ---- inlined from dither/blue-noise.ts (verbatim) ---- */

// Generated by scripts/generate-blue-noise.ts. Do not edit by hand.
// 64x64 void-and-cluster blue noise, one byte per cell (rank / 16), base64.
const BLUE_NOISE_64_BASE64 =
  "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";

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

const matrixWrap = (value: number, size: number) =>
  ((Math.floor(value) % size) + size) % size;

/** The threshold in (0, 1) at cell (x, y). Coordinates wrap. */
const thresholdAt = (matrix: DitherMatrix, x: number, y: number) => {
  const map = getThresholdMap(matrix);
  return map.thresholds[matrixWrap(y, map.size) * map.size + matrixWrap(x, map.size)] ?? 0;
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

/* ---- inlined from DitherGlobe.tsx (verbatim) ---- */

type Rgba=readonly [number,number,number,number];
type DitherColor=string;
type GlobeMarker={at:LatLon;color?:string};
type GlobeArc={from:LatLon;to:LatLon;color?:string};
type DitherGlobeProps=EffectBaseProps & {
 color?:string;markers?:readonly GlobeMarker[];arcs?:readonly GlobeArc[];
 rotationSpeed?:number;startLongitude?:number;tilt?:number;light?:number;ocean?:number;
 atmosphere?:boolean;cell?:number;matrix?:DitherMatrix;animate?:boolean;seconds?:number;showArcs?:boolean;
};
const OFFICES:readonly GlobeMarker[]=[{at:[51.51,-.13]},{at:[6.52,3.38]},{at:[40.71,-74]},{at:[35.68,139.69]},{at:[1.35,103.82]}];
const ROUTES:readonly GlobeArc[]=OFFICES.slice(1).map(m=>({from:OFFICES[0].at,to:m.at}));
const RADIANS = Math.PI / 180;
const RADIUS_SHARE = 0.42;

type Vec3 = readonly [number, number, number];

interface Disc {
  columns: number;
  rows: number;
  cx: number;
  cy: number;
  radius: number;
  /** Pixel index, then the view-space normal, for every pixel on the sphere. */
  sphere: Float32Array;
  /** Pixel index and glow strength for the atmosphere ring. */
  halo: Float32Array;
}

const buildDisc = (columns: number, rows: number): Disc => {
  const cx = columns / 2;
  const cy = rows / 2;
  const radius = Math.min(columns, rows) * RADIUS_SHARE;
  const sphere: number[] = [];
  const halo: number[] = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      const nx = (x + 0.5 - cx) / radius;
      const ny = (cy - y - 0.5) / radius;
      const r2 = nx * nx + ny * ny;
      if (r2 <= 1) {
        sphere.push(y * columns + x, nx, ny, Math.sqrt(1 - r2));
      } else if (r2 < 1.16) {
        halo.push(y * columns + x, 1 - (Math.sqrt(r2) - 1) / 0.077);
      }
    }
  }
  return {
    columns,
    cx,
    cy,
    halo: Float32Array.from(halo),
    radius,
    rows,
    sphere: Float32Array.from(sphere),
  };
};

/** The globe's orientation, as sines and cosines worked out once a frame. */
interface View {
  cosS: number;
  sinS: number;
  cosT: number;
  sinT: number;
}

/** `spin` turns about the axis, `tilt` leans it towards the viewer; radians. */
const makeView = (spin: number, tilt: number): View => ({
  cosS: Math.cos(spin),
  cosT: Math.cos(tilt),
  sinS: Math.sin(spin),
  sinT: Math.sin(tilt),
});

/** View space to the globe's own frame: undo the tilt, then the spin. */
const toWorld = ({ cosS, sinS, cosT, sinT }: View, [x, y, z]: Vec3): Vec3 => {
  const y1 = y * cosT - z * sinT;
  const z1 = y * sinT + z * cosT;
  return [x * cosS + z1 * sinS, y1, -x * sinS + z1 * cosS];
};

/** The globe's frame to view space. */
const toView = ({ cosS, sinS, cosT, sinT }: View, [x, y, z]: Vec3): Vec3 => {
  const x1 = x * cosS - z * sinS;
  const z1 = x * sinS + z * cosS;
  return [x1, y * cosT + z1 * sinT, -y * sinT + z1 * cosT];
};

const fromLatLon = ([lat, lon]: LatLon): Vec3 => {
  const phi = lat * RADIANS;
  const lambda = lon * RADIANS;
  return [
    Math.cos(phi) * Math.sin(lambda),
    Math.sin(phi),
    Math.cos(phi) * Math.cos(lambda),
  ];
};

const lightVector = (degrees: number): Vec3 => {
  const angle = degrees * RADIANS;
  const x = Math.sin(angle) * 0.75;
  const y = Math.cos(angle) * 0.75;
  const length = Math.hypot(x, y, 0.62);
  return [x / length, y / length, 0.62 / length];
};

interface Paint {
  land: Rgba;
  accent: Rgba;
  extra: ReadonlyMap<DitherColor, Rgba>;
}

interface Scene {
  disc: Disc;
  view: View;
  light: Vec3;
  ocean: number;
  matrix: DitherMatrix;
  paint: Paint;
}

const put = (data: Uint8ClampedArray, index: number, [r, g, b, a]: Rgba) => {
  const at = index * 4;
  data[at] = r * 255;
  data[at + 1] = g * 255;
  data[at + 2] = b * 255;
  data[at + 3] = a * 255;
};

const surfaceTone = (scene: Scene, normal: Vec3) => {
  const { view, light, ocean } = scene;
  const lit =
    normal[0] * light[0] + normal[1] * light[1] + normal[2] * light[2];
  // Lambert light with a short soft edge past the terminator.
  const shade = Math.min(1, Math.max(0, (lit + 0.08) / 1.08));
  const [wx, wy, wz] = toWorld(view, normal);
  const lat = Math.asin(Math.max(-1, Math.min(1, wy))) / RADIANS;
  const lon = Math.atan2(wx, wz) / RADIANS;
  if (landCoverage(lat, lon) >= 0.5) {
    return 0.07 + 0.93 * shade;
  }
  const rim = (1 - normal[2]) ** 3;
  return shade * (ocean * (0.5 + rim) + rim * 0.1);
};

/** Land, sea and terminator: one dithered tone per pixel of the sphere. */
const paintSphere = (image: ImageData, scene: Scene) => {
  const { disc, matrix, paint } = scene;
  const { sphere, columns } = disc;
  for (let i = 0; i < sphere.length; i += 4) {
    const index = sphere[i] ?? 0;
    const tone = surfaceTone(scene, [
      sphere[i + 1] ?? 0,
      sphere[i + 2] ?? 0,
      sphere[i + 3] ?? 0,
    ]);
    const x = index % columns;
    if (tone > thresholdAt(matrix, x, (index - x) / columns)) {
      put(image.data, index, paint.land);
    }
  }
};

/** A thin glow around the sphere, strongest towards the light. */
const paintAtmosphere = (image: ImageData, scene: Scene) => {
  const { disc, light, matrix, paint } = scene;
  const { halo, columns, cx, cy, radius } = disc;
  for (let i = 0; i < halo.length; i += 2) {
    const index = halo[i] ?? 0;
    const x = index % columns;
    const y = (index - x) / columns;
    const nx = (x + 0.5 - cx) / radius;
    const ny = (cy - y - 0.5) / radius;
    const facing = Math.max(
      0,
      (nx * light[0] + ny * light[1]) / Math.hypot(nx, ny)
    );
    const tone = (halo[i + 1] ?? 0) ** 2 * (0.12 + 0.5 * facing);
    if (tone > thresholdAt(matrix, x, y)) {
      put(image.data, index, paint.land);
    }
  }
};

interface Projected {
  x: number;
  y: number;
  /** Depth towards the viewer, -1 to 1 on the surface. */
  z: number;
  /** In front of the globe, or beside it where the globe can't hide it. */
  visible: boolean;
}

const projectPoint = (disc: Disc, view: View, point: Vec3): Projected => {
  const [x, y, z] = toView(view, point);
  return {
    visible: z > 0 || x * x + y * y > 1,
    x: disc.cx + x * disc.radius,
    y: disc.cy - y * disc.radius,
    z,
  };
};

const rgba = (color: Rgba) =>
  `rgba(${color[0] * 255}, ${color[1] * 255}, ${color[2] * 255}, ${color[3]})`;

const fillCell = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size = 1
) => {
  const offset = Math.floor(size / 2);
  context.fillRect(Math.round(x) - offset, Math.round(y) - offset, size, size);
};

const PULSE = 2.6;

const paintMarker = (
  context: CanvasRenderingContext2D,
  scene: Scene,
  point: Projected,
  phase: number
) => {
  // An expanding ring of dithered cells that fades as it grows.
  const ring = 2 + phase * Math.max(6, scene.disc.radius * 0.1);
  const fade = (1 - phase) ** 1.5;
  const steps = Math.ceil(ring * 6);
  for (let s = 0; s < steps; s += 1) {
    const angle = (s / steps) * Math.PI * 2;
    const x = Math.round(point.x + Math.cos(angle) * ring);
    // Flattened by depth, so rings near the limb lie on the surface.
    const y = Math.round(point.y + Math.sin(angle) * ring * point.z);
    if (fade > thresholdAt(scene.matrix, x, y)) {
      fillCell(context, x, y);
    }
  }
  fillCell(context, point.x, point.y, 3);
};

const paintMarkers = (
  context: CanvasRenderingContext2D,
  scene: Scene,
  markers: readonly GlobeMarker[],
  time: number
) => {
  const { disc, view, paint } = scene;
  for (const [index, marker] of markers.entries()) {
    const point = projectPoint(disc, view, fromLatLon(marker.at));
    if (point.z > 0.05) {
      context.fillStyle = rgba(
        (marker.color && paint.extra.get(marker.color)) || paint.accent
      );
      paintMarker(context, scene, point, (time / PULSE + index * 0.37) % 1);
    }
  }
};

/** A point on the great circle from `a` to `b`, lifted in the middle. */
const arcPoint = (a: Vec3, b: Vec3, angle: number, s: number): Vec3 => {
  const sin = Math.sin(angle) || 1;
  const wa = Math.sin((1 - s) * angle) / sin;
  const wb = Math.sin(s * angle) / sin;
  const lift = 1 + Math.sin(Math.PI * s) * (0.06 + angle * 0.1);
  return [
    (a[0] * wa + b[0] * wb) * lift,
    (a[1] * wa + b[1] * wb) * lift,
    (a[2] * wa + b[2] * wb) * lift,
  ];
};

const paintArcs = (
  context: CanvasRenderingContext2D,
  scene: Scene,
  arcs: readonly GlobeArc[],
  time: number
) => {
  const { disc, view, paint } = scene;
  for (const [index, arc] of arcs.entries()) {
    const a = fromLatLon(arc.from);
    const b = fromLatLon(arc.to);
    const angle = Math.acos(
      Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])
    );
    context.fillStyle = rgba(
      (arc.color && paint.extra.get(arc.color)) || paint.accent
    );
    const steps = Math.max(12, Math.ceil(angle * disc.radius * 1.3));
    // A bright stretch travels along each arc; the rest is dotted.
    const head = (time / 3.2 + index * 0.41) % 1.5;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const point = projectPoint(disc, view, arcPoint(a, b, angle, t));
      const lit = t <= head && t > head - 0.25;
      if (point.visible && (lit || s % 3 === 0)) {
        fillCell(context, point.x, point.y);
      }
    }
  }
};

function DitherGlobe(props:DitherGlobeProps){
 const fx=useEffectProps(props), canvas=useRef<HTMLCanvasElement>(null);
 const cell=Math.max(1,Math.min(8,props.cell??2)), columns=Math.floor(640/cell), rows=Math.floor(360/cell);
 const disc=useMemo(()=>buildDisc(columns,rows),[columns,rows]);
 useLayoutEffect(()=>{
  const ctx=canvas.current?.getContext('2d'); if(!ctx)return;
  const time=props.animate===false?0:fx.t*(props.seconds??12), markers=props.markers??OFFICES, arcs=props.showArcs===false?[]:props.arcs??ROUTES;
  const extra=new Map<string,Rgba>();
  for(const m of [...markers,...arcs])if(m.color)extra.set(m.color,readColor(m.color));
  const scene:Scene={disc,view:makeView(((props.startLongitude??10)+time*(props.rotationSpeed??6))*RADIANS,-(props.tilt??18)*RADIANS),light:lightVector(props.light??300),ocean:Math.max(0,Math.min(1,props.ocean??.18)),matrix:props.matrix??'bayer4',paint:{land:readColor(props.color??fx.roles.accent),accent:readColor(props.accent??fx.roles.ink),extra}};
  const image=ctx.createImageData(columns,rows);paintSphere(image,scene);
  if(props.atmosphere!==false)paintAtmosphere(image,scene);
  ctx.putImageData(image,0,0);paintArcs(ctx,scene,arcs,time);paintMarkers(ctx,scene,markers,time);
 });
 return <EffectRoot fx={fx}><canvas ref={canvas} width={columns} height={rows} aria-label="Rotating dithered world with geographic routes" style={{width:'100%',height:'100%',objectFit:'contain',imageRendering:'pixelated'}}/></EffectRoot>;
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

type DitherGlobeElementProps = {
  cell?: number;
  matrix?: "bayer2" | "bayer4" | "bayer8" | "blue-noise";
  animate?: boolean;
  seconds?: number;
  rotationSpeed?: number;
  startLongitude?: number;
  tilt?: number;
  light?: number;
  ocean?: number;
  atmosphere?: boolean;
  showArcs?: boolean;
  markers?: GlobeMarker[];
  arcs?: GlobeArc[];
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

export const DitherGlobeElement: React.FC<DitherGlobeElementProps> = ({
  cell = 2,
  matrix = "bayer4",
  animate = true,
  seconds = 12,
  rotationSpeed = 6,
  startLongitude = 10,
  tilt = 18,
  light = 300,
  ocean = 0.18,
  atmosphere = true,
  showArcs = true,
  markers,
  arcs,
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
      <DitherGlobe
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
        rotationSpeed={rotationSpeed}
        startLongitude={startLongitude}
        tilt={tilt}
        light={light}
        ocean={ocean}
        atmosphere={atmosphere}
        showArcs={showArcs}
        markers={markers}
        arcs={arcs}
      />
    </div>
  );
};
