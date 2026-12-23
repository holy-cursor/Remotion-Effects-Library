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

/* ---- inlined from MoreEffects.tsx (verbatim) ---- */

/**
 * Nineteen progress-driven effects. Every component takes the shared
 * EffectBaseProps (theme, palette, accent, fontFamily, background, scale,
 * speed, delay, grain, grid) on top of its own props.
 * Defaults draw nothing behind content (legacy behaviour); pass
 * `background="canvas"` to get a themed stage.
 */
type Props = EffectBaseProps & { children?: React.ReactNode; color?: string };

const fill: React.CSSProperties = { position: "absolute", inset: 0 };
const center: React.CSSProperties = {
  display: "grid",
  placeItems: "center",
  position: "absolute",
  inset: 0,
};

/* ------------------------------------------------------------------- Iris */
type IrisProps = Props & {
  /** Opening centre in 0..1 of the box. Default [0.5, 0.5]. */
  origin?: [number, number];
  /** Accent ring that rides the opening edge. Default true. */
  ring?: boolean;
  /** Edge softness in % of the radius. Default 1.5. */
  feather?: number;
};
/** Circular aperture reveal with a travelling accent ring. */
function Iris(props: IrisProps) {
  const { children, origin = [0.5, 0.5], ring = true, feather = 1.5, color } = props;
  const fx = useEffectProps(props);
  const p = ease.inOutCubic(fx.t);
  const r = p * 104;
  const at = `${origin[0] * 100}% ${origin[1] * 100}%`;
  const ringColor = color ?? fx.roles.accent;
  const ringFade = 1 - phase(fx.t, 0.7, 1);
  const masked =
    fx.t >= 1
      ? undefined
      : `radial-gradient(circle farthest-corner at ${at}, #000 ${r}%, transparent ${r + feather}%)`;
  return (
    <EffectRoot fx={fx}>
      <div style={{ position: "relative" }}>
        <div style={{ maskImage: masked, WebkitMaskImage: masked, opacity: fx.t <= 0 ? 0 : 1 }}>
          {children}
        </div>
        {ring && fx.t > 0 && fx.t < 1 && (
          <div
            style={{
              ...fill,
              pointerEvents: "none",
              opacity: ringFade,
              background: `radial-gradient(circle farthest-corner at ${at}, transparent ${Math.max(0, r - 0.4)}%, ${ringColor} ${r}%, transparent ${r + 3}%)`,
            }}
          />
        )}
      </div>
    </EffectRoot>
  );
}

/* -------------------------------------------------------------- StripWipe */
/** Horizontal bands wipe in one after another, each led by an accent sliver. */
function StripWipe(props: Props & { bands?: number; edge?: boolean }) {
  const { children, bands = 8, edge = true, color } = props;
  const fx = useEffectProps(props);
  const n = Math.max(1, Math.round(bands));
  const edgeColor = color ?? fx.roles.accent;
  return (
    <EffectRoot fx={fx}>
      <div style={{ position: "relative" }}>
        <div style={{ visibility: "hidden" }}>{children}</div>
        {Array.from({ length: n }, (_, i) => {
          const k = ease.outQuart(stagger(fx.t, i, n, 0.45));
          const top = (i * 100) / n;
          const bottom = ((n - i - 1) * 100) / n;
          return (
            <React.Fragment key={i}>
              <div style={{ ...fill, clipPath: `inset(${top}% ${(1 - k) * 100}% ${bottom}% 0)` }}>{children}</div>
              {edge && k > 0 && k < 1 && (
                <div
                  style={{
                    position: "absolute",
                    top: `${top}%`,
                    height: `${100 / n}%`,
                    left: `calc(${k * 100}% - 3px)`,
                    width: 3 + 24 * (1 - k),
                    background: `linear-gradient(90deg, ${edgeColor}, transparent)`,
                    opacity: 1 - k * 0.6,
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </EffectRoot>
  );
}

/* -------------------------------------------------------------- FocusPull */
/** Rack-focus: content resolves from a soft, slightly oversized blur. */
function FocusPull(props: Props & { blur?: number }) {
  const { children, blur = 14 } = props;
  const fx = useEffectProps(props);
  const k = ease.outCubic(fx.t);
  return (
    <EffectRoot fx={fx}>
      <div
        style={{
          filter: k < 1 ? `blur(${(1 - k) * blur}px) saturate(${0.7 + 0.3 * k})` : undefined,
          transform: `scale(${1.12 - 0.12 * k})`,
          opacity: 0.25 + 0.75 * ease.outQuart(fx.t * 1.6),
        }}
      >
        {children}
      </div>
    </EffectRoot>
  );
}

/* ------------------------------------------------------------------ Sheen */
/** A light sweep across content: wide soft bloom with a bright core. */
function Sheen(props: Props & { angle?: number }) {
  const { children, color = "#ffffff", angle = 115 } = props;
  const fx = useEffectProps(props);
  const x = lerp(-85, 85, ease.inOutCubic(fx.t));
  return (
    <EffectRoot fx={fx}>
      <div style={{ position: "relative", overflow: "hidden", borderRadius: "inherit" }}>
        {children}
        <div
          style={{
            position: "absolute",
            inset: "-50%",
            pointerEvents: "none",
            mixBlendMode: "screen",
            background: `linear-gradient(${angle}deg, transparent 38%, ${alpha(color, 0.18)} 46%, ${alpha(color, 0.75)} 50%, ${alpha(color, 0.18)} 54%, transparent 62%)`,
            transform: `translateX(${x}%)`,
            opacity: Math.sin(Math.PI * clamp01(fx.t)) ** 0.5,
          }}
        />
      </div>
    </EffectRoot>
  );
}

/* ------------------------------------------------------------------ Orbit */
/** Items circle on a tilted ellipse with depth: far items shrink, blur and dim. */
function Orbit(props: Props & { radius?: number; tilt?: number; depth?: boolean }) {
  const { children, radius = 145, tilt = 0.45, depth = true } = props;
  const fx = useEffectProps(props);
  const count = React.Children.count(children);
  return (
    <EffectRoot fx={fx}>
      <div style={center}>
        {React.Children.map(children, (item, i) => {
          const a = 2 * Math.PI * (fx.t + i / Math.max(1, count));
          const z = Math.sin(a);
          return (
            <div
              style={{
                position: "absolute",
                zIndex: Math.round(100 + 90 * z),
                filter: depth && z < 0 ? `blur(${-z * 1.6}px)` : undefined,
                opacity: depth ? 0.55 + 0.45 * (z + 1) / 2 : 1,
                transform: `translate(${radius * Math.cos(a)}px, ${radius * tilt * z}px) scale(${0.78 + 0.22 * z})`,
              }}
            >
              {item}
            </div>
          );
        })}
      </div>
    </EffectRoot>
  );
}

/* ----------------------------------------------------------- GlowingTrace */
/** Draws an SVG path with a bloom, a hot head and a fading tail. */
function GlowingTrace(
  props: Props & { path: string; viewBox?: string; width?: number | string; strokeWidth?: number },
) {
  const { path, viewBox = "0 0 420 160", width = "80%", strokeWidth = 4 } = props;
  const fx = useEffectProps(props);
  const color = props.color ?? fx.roles.accent;
  const k = ease.inOutCubic(fx.t);
  const head = Math.min(0.06, k);
  const common = {
    d: path,
    pathLength: 1,
    fill: "none",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <EffectRoot fx={fx}>
      <svg viewBox={viewBox} width={width} style={{ overflow: "visible" }}>
        <path {...common} stroke={fx.roles.line} strokeWidth={strokeWidth * 0.5} opacity={0.6} />
        <path
          {...common}
          stroke={color}
          strokeWidth={strokeWidth * 3.5}
          strokeDasharray="1 1"
          strokeDashoffset={1 - k}
          opacity={0.22}
          style={{ filter: `blur(${strokeWidth * 1.6}px)` }}
        />
        <path {...common} stroke={color} strokeWidth={strokeWidth} strokeDasharray="1 1" strokeDashoffset={1 - k} />
        {k > 0 && k < 1 && (
          <path
            {...common}
            stroke="#ffffff"
            strokeWidth={strokeWidth * 0.9}
            strokeDasharray={`${head} 2`}
            strokeDashoffset={-(k - head)}
            style={{ filter: `drop-shadow(0 0 ${strokeWidth * 1.5}px ${color})` }}
          />
        )}
      </svg>
    </EffectRoot>
  );
}

/* -------------------------------------------------------------- ColorWave */
/** A crest of accent colour travels through the text, lifting each letter it passes. */
function ColorWave(props: Props & { text: string; fontSize?: number; base?: string; width?: number }) {
  const { text, fontSize = 76, width = 1.6 } = props;
  const fx = useEffectProps(props);
  const color = props.color ?? fx.roles.accent;
  const base = props.base ?? fx.roles.ink;
  const chars = Array.from(text);
  const pos = fx.t * (chars.length + 4) - 2;
  return (
    <EffectRoot fx={fx} inline>
      <strong style={{ fontSize, whiteSpace: "pre", letterSpacing: "-0.04em" }}>
        {chars.map((c, i) => {
          const g = Math.exp(-(((pos - i) / width) ** 2));
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: mix(base, color, g),
                transform: `translateY(${-g * fontSize * 0.08}px)`,
              }}
            >
              {c}
            </span>
          );
        })}
      </strong>
    </EffectRoot>
  );
}

/* ------------------------------------------------------------ LetterSwing */
/** Letters swing down from a hinge on their top-left corner and settle with a spring. */
function LetterSwing(props: Props & { text: string; fontSize?: number }) {
  const { text, fontSize = 72 } = props;
  const fx = useEffectProps(props);
  const chars = Array.from(text);
  return (
    <EffectRoot fx={fx} inline>
      <strong style={{ fontSize, whiteSpace: "pre", letterSpacing: "-0.04em" }}>
        {chars.map((c, i) => {
          const local = stagger(fx.t, i, chars.length, 0.5);
          const s = spring01(local, springs.bouncy);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                transformOrigin: "0% 0%",
                opacity: clamp01(local * 5),
                transform: `rotate(${-70 * (1 - s)}deg)`,
              }}
            >
              {c}
            </span>
          );
        })}
      </strong>
    </EffectRoot>
  );
}

/* --------------------------------------------------------------- Scramble */
type ScrambleProps = Props & {
  text: string;
  /** Glyphs used while a character is unresolved. */
  pool?: string;
  /** Share of the timeline every character spends scrambling. Default 0.35. */
  churn?: number;
  fontSize?: number;
  seed?: number;
};
/** Decoder text: characters churn through a glyph pool and lock in left to right. */
function Scramble(props: ScrambleProps) {
  const { text, pool = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+/<>", churn = 0.35, fontSize = 68, seed = 3 } = props;
  const fx = useEffectProps(props);
  const chars = Array.from(text);
  const n = chars.length;
  const tick = Math.floor(fx.t * 60);
  return (
    <EffectRoot fx={fx} inline>
      <b
        style={{
          font: fx.font ? undefined : `bold ${fontSize}px monospace`,
          fontSize,
          fontWeight: 700,
          whiteSpace: "pre",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {chars.map((c, i) => {
          const start = n <= 1 ? 0 : (i / (n - 1)) * (1 - churn);
          const lock = start + churn;
          const done = fx.t >= lock;
          const active = fx.t >= start && !done;
          if (c === " ") return <span key={i}> </span>;
          const g = pool[Math.floor(hash01(i * 13 + tick, seed) * pool.length)] ?? c;
          const flash = done ? 1 - phase(fx.t, lock, lock + 0.08) : 0;
          return (
            <span
              key={i}
              style={{
                color: active ? fx.roles.accent : done ? mix(fx.roles.ink, fx.roles.accent, flash) : fx.roles.inkMuted,
                opacity: fx.t < start ? 0.35 : 1,
              }}
            >
              {done ? c : g}
            </span>
          );
        })}
      </b>
    </EffectRoot>
  );
}

/* --------------------------------------------------------- TrackingReveal */
/** Wide-tracked, blurred letters pull together into the final word shape. */
function TrackingReveal(props: Props & { tracking?: number; fontSize?: number }) {
  const { children, tracking = 18, fontSize = 66 } = props;
  const fx = useEffectProps(props);
  const k = ease.outExpo(fx.t);
  return (
    <EffectRoot fx={fx}>
      <div
        style={{
          letterSpacing: `calc(${(1 - k) * tracking}px - 0.02em)`,
          opacity: ease.outCubic(fx.t * 1.4),
          filter: k < 1 ? `blur(${(1 - k) * 6}px)` : undefined,
          fontSize,
          fontWeight: 800,
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </div>
    </EffectRoot>
  );
}

/* ------------------------------------------------------------ RollCounter */
type RollCounterProps = Props & {
  from?: number;
  to?: number;
  fontSize?: number;
  prefix?: string;
  suffix?: string;
  /** Group thousands with commas. Default true. */
  grouping?: boolean;
};
/** Odometer counter: each digit column rolls, with blur proportional to its speed. */
function RollCounter(props: RollCounterProps) {
  const { from = 0, to = 100, fontSize = 80, prefix = "", suffix = "", grouping = true } = props;
  const fx = useEffectProps(props);
  const k = ease.outQuart(fx.t);
  const value = lerp(from, to, k);
  const shown = fx.t >= 1 ? to : value;
  const negative = shown < 0;
  const abs = Math.abs(shown);
  const digits = Math.max(1, String(Math.floor(Math.max(Math.abs(from), Math.abs(to)))).length);
  // derivative of outQuart, scaled to digits per frame-ish
  const velocity = 4 * (1 - clamp01(fx.t)) ** 3 * Math.abs(to - from);
  const cols: React.ReactNode[] = [];
  for (let place = digits - 1; place >= 0; place--) {
    const unit = 10 ** place;
    const pos = place === 0 ? abs % 10 : (abs / unit) % 10;
    const exact = fx.t >= 1 ? Math.floor(abs / unit) % 10 : pos;
    const blur = Math.min(4, (velocity / unit) * 0.012) * (fx.t < 1 ? 1 : 0);
    const leadingZero = place > 0 && abs < unit && Math.max(Math.abs(from), Math.abs(to)) >= unit;
    cols.push(
      <span
        key={place}
        style={{
          display: "inline-block",
          height: "1em",
          overflow: "hidden",
          verticalAlign: "top",
          opacity: leadingZero ? 0.18 : 1,
          maskImage: "linear-gradient(transparent, #000 18%, #000 82%, transparent)",
          WebkitMaskImage: "linear-gradient(transparent, #000 18%, #000 82%, transparent)",
        }}
      >
        <span
          style={{
            display: "block",
            transform: `translateY(${-exact}em)`,
            filter: blur > 0.15 ? `blur(${blur}px)` : undefined,
          }}
        >
          {Array.from({ length: 11 }, (_, d) => (
            <span key={d} style={{ display: "block", height: "1em", lineHeight: "1em" }}>
              {d % 10}
            </span>
          ))}
        </span>
      </span>,
    );
    if (grouping && place > 0 && place % 3 === 0) {
      cols.push(
        <span key={"c" + place} style={{ display: "inline-block", width: "0.3em", textAlign: "center" }}>
          ,
        </span>,
      );
    }
  }
  return (
    <EffectRoot fx={fx} inline>
      <b
        style={{
          font: fx.font ? undefined : `bold ${fontSize}px monospace`,
          fontSize,
          fontWeight: 700,
          lineHeight: 1,
          display: "inline-flex",
          alignItems: "flex-start",
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "-0.02em",
        }}
      >
        {prefix && <span>{prefix}</span>}
        {negative && <span>−</span>}
        {cols}
        {suffix && <span style={{ marginLeft: "0.05em" }}>{suffix}</span>}
      </b>
    </EffectRoot>
  );
}

/* -------------------------------------------------------- CompressionRing */
type CompressionRingProps = Props & {
  /** Fraction of the ring left at progress 1. Default 0.15. */
  end?: number;
  trailColor?: string;
  size?: number;
  thickness?: number;
  /** Show the remaining share in the centre. Default false. */
  showValue?: boolean;
  label?: string;
};
/** A full ring compresses to a sliver; a lagging trail arc follows it in. */
function CompressionRing(props: CompressionRingProps) {
  const { end = 0.15, size = 200, thickness = 17, showValue = false, label } = props;
  const fx = useEffectProps(props);
  const color = props.color ?? fx.roles.accent;
  const trail = props.trailColor ?? fx.roles.secondary;
  const k = ease.inOutCubic(fx.t);
  const lead = 1 - (1 - end) * k;
  const lag = 1 - (1 - end) * ease.inOutCubic(fx.t ** 1.35);
  const r = 78;
  const ring = (len: number, stroke: string, w: number, extra?: React.SVGProps<SVGCircleElement>) => (
    <circle
      cx={100}
      cy={100}
      r={r}
      pathLength={1}
      fill="none"
      stroke={stroke}
      strokeWidth={w}
      strokeLinecap="round"
      strokeDasharray={`${Math.max(0.0001, len)} 1`}
      transform="rotate(-90 100 100)"
      {...extra}
    />
  );
  return (
    <EffectRoot fx={fx} inline>
      <svg height={size} width={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
        <circle cx={100} cy={100} r={r} fill="none" stroke={fx.roles.line} strokeWidth={thickness} />
        {ring(lag, trail, thickness, { opacity: 0.55 })}
        {ring(lead, color, thickness * 1.8, { opacity: 0.18, style: { filter: "blur(6px)" } })}
        {ring(lead, color, thickness)}
        {(showValue || label) && (
          <g fill={fx.roles.ink} textAnchor="middle" fontFamily="inherit">
            {showValue && (
              <text x={100} y={label ? 106 : 114} fontSize={40} fontWeight={700} letterSpacing={-1.5}>
                {Math.round(lead * 100)}%
              </text>
            )}
            {label && (
              <text x={100} y={showValue ? 132 : 106} fontSize={13} fill={fx.roles.inkMuted} letterSpacing={1.5}>
                {label.toUpperCase()}
              </text>
            )}
          </g>
        )}
      </svg>
    </EffectRoot>
  );
}

/* ------------------------------------------------------------ SegmentFill */
/** Skewed segments light up in sequence, each with a small spring pop. */
function SegmentFill(
  props: Props & { count?: number; inactiveColor?: string; width?: number; height?: number; gap?: number },
) {
  const { count = 16, width = 18, height = 65, gap = 4 } = props;
  const fx = useEffectProps(props);
  const color = props.color ?? fx.roles.accent;
  const inactive = props.inactiveColor ?? fx.roles.line;
  const n = Math.max(1, Math.round(count));
  const lit = fx.t * n;
  return (
    <EffectRoot fx={fx} inline>
      <div style={{ display: "flex", gap, alignItems: "center" }}>
        {Array.from({ length: n }, (_, i) => {
          const local = clamp01(lit - i);
          const s = spring01(clamp01(local * 1.6), springs.snappy);
          const on = local > 0;
          const lead = on && lit - i < 1.5 && fx.t < 1;
          return (
            <i
              key={i}
              style={{
                width,
                height,
                borderRadius: 3,
                transform: `skewX(-12deg) scaleY(${on ? 0.86 + 0.14 * s : 0.86})`,
                background: on ? `linear-gradient(180deg, ${mix(color, "#ffffff", 0.18)}, ${color})` : inactive,
                boxShadow: lead ? `0 0 18px ${alpha(color.startsWith("#") ? color : "#ffffff", 0.55)}` : undefined,
                opacity: on ? 0.55 + 0.45 * s : 1,
              }}
            />
          );
        })}
      </div>
    </EffectRoot>
  );
}

/* ------------------------------------------------------------- DepthFlyIn */
/** Content flies in from depth with a 3D turn and atmospheric blur. */
function DepthFlyIn(props: Props) {
  const { children } = props;
  const fx = useEffectProps(props);
  const k = ease.outQuint(fx.t);
  return (
    <EffectRoot fx={fx}>
      <div
        style={{
          opacity: ease.outCubic(fx.t * 3),
          filter: k < 0.98 ? `blur(${(1 - k) * 8}px)` : undefined,
          transform: `perspective(900px) translateZ(${(1 - k) * -520}px) rotateY(${(1 - k) * 48}deg) rotateX(${(1 - k) * 18}deg)`,
        }}
      >
        {children}
      </div>
    </EffectRoot>
  );
}

/* --------------------------------------------------------------- FoldAway */
/** Content folds back on its top hinge, darkening as it turns away. */
function FoldAway(props: Props) {
  const { children } = props;
  const fx = useEffectProps(props);
  const k = ease.inCubic(fx.t);
  return (
    <EffectRoot fx={fx}>
      <div
        style={{
          position: "relative",
          transformOrigin: "top",
          transform: `perspective(700px) rotateX(${-89 * k}deg)`,
          opacity: 1 - phase(fx.t, 0.82, 1),
        }}
      >
        {children}
        <div style={{ ...fill, pointerEvents: "none", background: "#000", opacity: 0.45 * k }} />
      </div>
    </EffectRoot>
  );
}

/* ------------------------------------------------------------------- Dock */
type DockProps = Props & {
  x?: number;
  y?: number;
  /** Scale reached at progress 1. Preferred over the legacy `scale`. */
  targetScale?: number;
  /** Arc height of the travel in px. Default 40. */
  arc?: number;
};
/**
 * Content travels on an arc to a docked corner position and shrinks.
 * Legacy: if `targetScale` is not set, a numeric `scale` is read as the target scale
 * (its earlier meaning) and does not scale the whole effect.
 */
function Dock(props: DockProps) {
  const { children, x = 175, y = -86, arc = 40 } = props;
  const legacyScale = props.targetScale === undefined && props.scale !== undefined;
  const target = props.targetScale ?? props.scale ?? 0.32;
  const fx = useEffectProps({ ...props, scale: legacyScale ? 1 : props.scale });
  const k = ease.inOutCubic(fx.t);
  const lift = Math.sin(Math.PI * k) * arc;
  return (
    <EffectRoot fx={fx}>
      <div
        style={{
          transform: `translate(${x * k}px, ${y * k - lift}px) scale(${1 + (target - 1) * k}) rotate(${-6 * Math.sin(Math.PI * k)}deg)`,
          filter: `drop-shadow(0 ${18 * (1 - k)}px ${24 * (1 - k)}px ${alpha(fx.roles.shadow, 0.22 * (1 - k))})`,
        }}
      >
        {children}
      </div>
    </EffectRoot>
  );
}

/* ------------------------------------------------------------ MovingBlobs */
/** Soft colour fields drifting on Lissajous paths. Fills its parent. */
function MovingBlobs(props: Props & { colors?: string[]; blur?: number; size?: number }) {
  const { blur = 48, size = 220 } = props;
  const fx = useEffectProps(props);
  const colors = props.colors ?? [fx.roles.accent, fx.roles.secondary, fx.roles.tertiary];
  return (
    <EffectRoot fx={fx}>
      <div style={{ ...center, overflow: "hidden" }}>
        {colors.map((c, i) => {
          const a = fx.t * Math.PI * 2;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                width: size * (1 + 0.15 * i),
                height: size * (0.85 + 0.1 * i),
                borderRadius: "50%",
                background: `radial-gradient(circle at 40% 40%, ${c}, ${alpha(c.startsWith("#") ? c : "#ffffff", 0)} 70%)`,
                filter: `blur(${blur}px)`,
                opacity: 0.9,
                transform: `translate(${Math.sin(a + i * 2.1) * 210}px, ${Math.cos(a * 1.3 + i) * 110}px) scale(${1 + 0.18 * Math.sin(a * 2 + i)})`,
              }}
            />
          );
        })}
      </div>
    </EffectRoot>
  );
}

/* ---------------------------------------------------------------- DotDrift */
/** A dotted field drifts diagonally behind the content. Fills its parent. */
function DotDrift(props: Props & { spacing?: number }) {
  const { children, spacing = 18 } = props;
  const fx = useEffectProps(props);
  const color = props.color ?? fx.roles.accent;
  return (
    <EffectRoot fx={fx}>
      <div
        style={{
          ...center,
          backgroundImage: `radial-gradient(${color} 1.3px, transparent 1.8px)`,
          backgroundSize: `${spacing}px ${spacing}px`,
          backgroundPosition: `${fx.t * spacing * 4}px ${fx.t * spacing * 2}px`,
          maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, #000 30%, transparent 80%)",
        }}
      />
      <div style={center}>{children}</div>
    </EffectRoot>
  );
}

/* -------------------------------------------------------------------- Scan */
/** A glowing scan line sweeps down; content above the line is tinted as scanned. */
function Scan(props: Props & { tint?: boolean }) {
  const { children, tint = true } = props;
  const fx = useEffectProps(props);
  const color = props.color ?? fx.roles.accent;
  const y = lerp(-8, 108, ease.inOutCubic(fx.t));
  const c = color.startsWith("#") ? color : "#ffffff";
  return (
    <EffectRoot fx={fx}>
      <div style={{ position: "relative", overflow: "hidden" }}>
        {children}
        {tint && (
          <div
            style={{
              ...fill,
              pointerEvents: "none",
              background: alpha(c, 0.08),
              clipPath: `inset(0 0 ${100 - clamp01(y / 100) * 100}% 0)`,
            }}
          />
        )}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            height: 44,
            top: `calc(${y}% - 44px)`,
            pointerEvents: "none",
            background: `linear-gradient(transparent, ${alpha(c, 0.45)})`,
            borderBottom: `2px solid ${color}`,
            boxShadow: `0 0 16px ${alpha(c, 0.6)}`,
          }}
        />
      </div>
    </EffectRoot>
  );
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

type DockElementProps = {
  children?: React.ReactNode;
  x?: number;
  y?: number;
  targetScale?: number;
  arc?: number;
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

export const DockElement: React.FC<DockElementProps> = ({
  children,
  x = 175,
  y = -86,
  targetScale = 0.32,
  arc = 40,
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
    const roles = rolesFor(palette ?? "saint-orange", theme ?? "dark", accent || undefined);
  return (
    <div style={{ position: "absolute", inset: 0, ...(background === "none" ? { display: "grid", placeItems: "center" } : {}) }}>
      <Dock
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
        x={x}
        y={y}
        targetScale={targetScale}
        arc={arc}
      >
        {children ?? (
          <div style={{ width: 150, height: 150, borderRadius: 34, background: `linear-gradient(150deg, ${mix(roles.accent, "#fff", 0.2)}, ${roles.accent})`, display: "grid", placeItems: "center", boxShadow: `0 20px 40px -12px ${alpha(roles.shadow, 0.5)}` }}>
            <Glyph kind={3} size={70} color={roles.onAccent} />
          </div>
        )}
      </Dock>
    </div>
  );
};
