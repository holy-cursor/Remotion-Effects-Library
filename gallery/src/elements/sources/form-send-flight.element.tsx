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

/* ---- inlined from InventoryEffects.tsx (verbatim) ---- */

/** UI, data and typography effects. All motion is a pure function of progress.
 * SVG effects use a 600 x 260 viewBox. No clocks or random values.
 * Colours come from design-token roles (core/tokens); `theme` accepts "light" | "dark"
 * or, as before, a partial InventoryTheme object.
 */
type InventoryTheme = {
  ink: string;
  paper: string;
  accent: string;
  secondary: string;
  muted: string;
};
const so = PALETTES["saint-orange"].light;
/** The Saint Orange light values, the library default. */
const inventoryTheme: InventoryTheme = {
  ink: so.ink,
  paper: so.surface,
  accent: so.accent,
  secondary: so.secondary,
  muted: so.line,
};
type InventoryProps = EffectBaseProps & {
  theme?: "light" | "dark" | Partial<InventoryTheme>;
};
type InvColors = InventoryTheme & { inkMuted: string; shadow: string; canvas: string; onAccent: string; tertiary: string };
type InvFx = ResolvedEffect & { c: InvColors };
function useInv(props: Omit<InventoryProps, "style" | "className">): InvFx {
  const fx = useEffectProps(props);
  const R = fx.roles;
  return {
    ...fx,
    c: {
      ink: R.ink,
      paper: R.surface,
      accent: R.accent,
      secondary: R.secondary,
      muted: R.line,
      inkMuted: R.inkMuted,
      shadow: R.shadow,
      canvas: R.canvas,
      onAccent: R.onAccent,
      tertiary: R.tertiary,
    },
  };
}
const clamp = (p: number) =>
  Math.max(0, Math.min(1, Number.isFinite(p) ? p : 0));
const phase = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const smooth = (p: number) => {
  const t = clamp(p);
  return t * t * (3 - 2 * t);
};
const out = (p: number) => 1 - (1 - clamp(p)) ** 3;
const outExpo = (p: number) => (p >= 1 ? 1 : 1 - 2 ** (-10 * clamp(p)));
const springPop = (p: number) => spring01(p, springs.snappy);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const uid = (id: string) => "inv" + id.replace(/[^a-zA-Z0-9_-]/g, "");
function Canvas({
  children,
  style,
  label,
  fx,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  label: string;
  fx: InvFx;
}) {
  const id = uid(useId());
  return (
    <EffectRoot fx={fx}>
      <svg
        viewBox="0 0 600 260"
        width="100%"
        height="100%"
        role="img"
        aria-label={label}
        style={{
          display: "block",
          overflow: "hidden",
          fontFamily: fx.font ?? "inherit",
          ...style,
        }}
      >
        <defs>
          <filter id={id + "soft"} x="-20%" y="-20%" width="140%" height="160%">
            <feDropShadow dx="0" dy="6" stdDeviation="9" floodColor={fx.c.shadow} floodOpacity={fx.mode === "dark" ? 0.5 : 0.14} />
          </filter>
        </defs>
        <g style={{ filter: `url(#${id}soft)` }}>{children}</g>
      </svg>
    </EffectRoot>
  );
}
function Cursor({ x, y, color, outline = "#FFFFFE" }: { x: number; y: number; color: string; outline?: string }) {
  return (
    <path
      d="M0 0V26L7 19L13 31L18 28L12 17L23 17Z"
      transform={`translate(${x} ${y})`}
      fill={color}
      stroke={outline}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  );
}
function Tick({
  x,
  y,
  p,
  color,
}: {
  x: number;
  y: number;
  p: number;
  color: string;
}) {
  return (
    <path
      d="M-7 0L-1 6L10 -7"
      transform={`translate(${x} ${y})`}
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      pathLength="1"
      strokeDasharray="1"
      strokeDashoffset={1 - clamp(p)}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}
function Envelope({
  x = 0,
  y = 0,
  w = 60,
  h = 40,
  color,
  fill,
}: {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  color: string;
  fill: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={w}
        height={h}
        rx="5"
        fill={fill}
        stroke={color}
        strokeWidth="2"
      />
      <path
        d={`M2 4L${w / 2} ${h * 0.55}L${w - 2} 4`}
        fill="none"
        stroke={color}
        strokeWidth="2"
      />
    </g>
  );
}

/** Expanding layout gap pushes two text runs apart as an object enters. */
function WordGapInsert({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  left = "Make",
  right = "room.",
  children,
  gap = 100,
}: InventoryProps & {
  left?: string;
  right?: string;
  children?: React.ReactNode;
  gap?: number;
}) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    p = outExpo(phase(progress, 0.15, 0.7)),
    pop = springPop(phase(progress, 0.3, 0.95));
  return (
    <EffectRoot fx={fx}>
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: t.ink,
        fontFamily: fx.font,
        fontSize: 52,
        fontWeight: 650,
        letterSpacing: -2,
        ...style,
      }}
    >
      <span>{left}</span>
      <div
        style={{
          width: Math.max(0, gap) * p,
          height: 100,
          overflow: "hidden",
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
        }}
      >
        <div
          style={{
            transform: `translateY(${70 * (1 - pop)}px) rotate(${150 * (1 - pop)}deg) scale(${Math.max(0, pop)})`,
          }}
        >
          {children ?? (
            <svg width="70" height="70" viewBox="0 0 70 70">
              <path
                d="M35 0L43 25L70 35L43 43L35 70L25 43L0 35L25 25Z"
                fill={t.accent}
              />
            </svg>
          )}
        </div>
      </div>
      <span>{right}</span>
    </div>
    </EffectRoot>
  );
}

/** Geometric selection turns supplied SVG glyphs from filled to outlined. */
function GlyphSelection({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  text = "CREATE",
  glyphs,
}: InventoryProps & { text?: string; glyphs?: React.ReactNode }) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    id = uid(useId()),
    p = smooth(phase(progress, 0.15, 0.72)),
    w = 448 * p,
    h = 100 * smooth(phase(progress, 0.15, 0.55));
  const art = glyphs ?? (
    <text
      x="300"
      y="158"
      textAnchor="middle"
      fontSize="82"
      fontWeight="700"
      letterSpacing="-4"
      textLength="420"
      lengthAdjust="spacingAndGlyphs"
    >
      {text}
    </text>
  );
  return (
    <Canvas fx={fx} style={style} label="Glyph selection">
      <defs>
        <clipPath id={id}>
          <rect x="76" y="75" width={w} height={h} />
        </clipPath>
        <mask id={id + "m"}>
          <rect width="600" height="260" fill="white" />
          <rect x="76" y="75" width={w} height={h} fill="black" />
        </mask>
      </defs>
      <g fill={t.ink} mask={`url(#${id}m)`}>
        {art}
      </g>
      <g fill="none" stroke={t.ink} strokeWidth="1.2" clipPath={`url(#${id})`}>
        {art}
      </g>
      {p > 0 && (
        <g>
          <rect
            x="76"
            y="75"
            width={w}
            height={h}
            fill={t.accent}
            fillOpacity=".06"
            stroke={t.accent}
          />
          {[76, 76 + w].flatMap((x) =>
            [75, 75 + h].map((y) => (
              <rect
                key={`${x}-${y}`}
                x={x - 3}
                y={y - 3}
                width="6"
                height="6"
                fill={t.ink}
              />
            )),
          )}
          <text
            x="76"
            y="63"
            fontSize="11"
            fill={t.ink}
            opacity={phase(progress, 0.72, 0.85)}
          >
            VECTOR SELECTION / {Math.round(w)} × {Math.round(h)}
          </text>
        </g>
      )}
      <g opacity={1 - phase(progress, 0.87, 1)}>
        <Cursor x={76 + w} y={75 + h} color={t.ink} />
      </g>
    </Canvas>
  );
}

/** Independently timed proof cards tumble from a stack; final card remains. */
function ProofStackTumble({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  cards = [
    { value: "2B+", label: "Impressions" },
    { value: "50+", label: "Projects" },
    { value: "20", label: "New effects" },
  ],
}: InventoryProps & { cards?: { value: string; label: string }[] }) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    p = clamp(progress),
    n = cards.length;
  return (
    <EffectRoot fx={fx}>
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        perspective: 900,
        overflow: "hidden",
        fontFamily: fx.font,
        ...style,
      }}
    >
      {cards.map((c, i) => {
        const interval = 0.72 / Math.max(1, n - 1),
          fall =
            i === n - 1
              ? 0
              : phase(
                  p,
                  0.2 + i * interval,
                  0.2 + i * interval + Math.min(0.22, interval * 0.8),
                ),
          depth = Math.max(0, i - (n - 1) * phase(p, 0.2, 0.92));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width: "66%",
              height: "65%",
              left: "17%",
              top: "20%",
              borderRadius: 18,
              padding: 22,
              boxSizing: "border-box",
              background: [t.accent, t.paper, t.secondary][i % 3],
              color: [t.onAccent, t.ink, t.onAccent][i % 3],
              boxShadow: `0 18px 40px ${alpha(t.shadow, fx.mode === "dark" ? 0.5 : 0.16)}`,
              zIndex: n - i,
              transformOrigin: "50% 100%",
              transform: `translateY(${-depth * 15 + fall * fall * 450}px) scale(${1 - depth * 0.055}) rotateX(${-fall * 105}deg) rotate(${fall * 12}deg)`,
              opacity: 1 - phase(fall, 0.8, 1),
              border: `1px solid ${alpha(t.muted, 0.9)}`,
            }}
          >
            <div style={{ fontSize: 12, letterSpacing: 2 }}>
              PROOF / {String(i + 1).padStart(2, "0")}
            </div>
            <div
              style={{
                fontSize: 58,
                fontWeight: 650,
                letterSpacing: -3,
                marginTop: 8,
              }}
            >
              {c.value}
            </div>
            <div style={{ fontSize: 17, opacity: 0.85 }}>{c.label}</div>
          </div>
        );
      })}
    </div>
    </EffectRoot>
  );
}

/** Drag selection, cycle candidates, lock one, then expand it. */
function SelectionRoulette({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  items = ["01 / Form", "02 / Type", "03 / Mark"],
  selectedIndex = 2,
}: InventoryProps & { items?: string[]; selectedIndex?: number }) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    p = clamp(progress),
    draw = smooth(phase(p, 0.05, 0.3)),
    expand = smooth(phase(p, 0.72, 0.96)),
    index =
      p < 0.65
        ? Math.floor(phase(p, 0.3, 0.65) * 8) % Math.max(1, items.length)
        : Math.max(0, Math.min(items.length - 1, selectedIndex));
  const w = lerp(280, 510, expand),
    h = lerp(150, 215, expand),
    x = 300 - w / 2,
    y = 130 - h / 2;
  return (
    <Canvas fx={fx} style={style} label="Selection roulette">
      <rect
        x={x}
        y={y}
        width={w * draw}
        height={h * draw}
        fill={t.muted}
        fillOpacity=".28"
        stroke={t.accent}
        strokeWidth="2"
        strokeDasharray={p < 0.65 ? "5 4" : undefined}
      />
      <g opacity={phase(p, 0.29, 0.35)}>
        <circle
          cx="300"
          cy="113"
          r={28 + 12 * expand}
          fill={[t.ink, t.accent, t.secondary][index % 3]}
        />
        <path
          d={index % 2 ? "M280 113H320M300 93V133" : "M280 113L294 127L322 98"}
          fill="none"
          stroke={t.onAccent}
          strokeWidth="4"
        />
        <text
          x="300"
          y={172 + 10 * expand}
          textAnchor="middle"
          fontSize="20"
          fontWeight="600"
          fill={t.ink}
        >
          {items[index] ?? "No candidates"}
        </text>
      </g>
      <g opacity={1 - phase(p, 0.7, 0.85)}>
        <Cursor x={x + w * draw} y={y + h * draw} color={t.ink} />
      </g>
    </Canvas>
  );
}

/** A selected row overtakes others; the displaced rows retain their order. */
function LeaderboardPromotion({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  items = ["Studio A", "Studio B", "Studio C", "Your studio"],
  fromIndex = 3,
  toIndex = 0,
}: InventoryProps & {
  items?: string[];
  fromIndex?: number;
  toIndex?: number;
}) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    n = items.length,
    from = Math.max(0, Math.min(n - 1, fromIndex)),
    to = Math.max(0, Math.min(n - 1, toIndex)),
    lift = smooth(phase(progress, 0.06, 0.22)) * (1 - smooth(phase(progress, 0.84, 0.98))),
    p = spring01(phase(progress, 0.14, 0.86), springs.soft),
    highlight = phase(progress, 0.08, 0.2),
    rh = Math.min(49, 210 / Math.max(1, n));
  return (
    <Canvas fx={fx} style={style} label="Leaderboard promotion">
      {items
        .map((label, i) => {
          const target =
            i === from
              ? to
              : from > to && i >= to && i < from
                ? i + 1
                : from < to && i > from && i <= to
                  ? i - 1
                  : i;
          const active = i === from;
          const displaced = !active && target !== i;
          const rowP = active ? p : spring01(phase(progress, 0.22 + Math.abs(i - to) * 0.05, 0.8 + Math.abs(i - to) * 0.04), springs.snappy);
          const row = lerp(i, target, rowP);
          const s = active ? 1 + 0.035 * lift : 1;
          const fillRow = active ? t.accent : t.paper;
          const txt = active ? t.onAccent : t.ink;
          const sub = active ? t.onAccent : t.inkMuted;
          return (
            <g
              key={i}
              transform={`translate(${300} ${24 + row * rh + (rh - 5) / 2}) scale(${s}) translate(${-300 + (active ? -6 * lift : 0)} ${-(rh - 5) / 2})`}
              opacity={active || highlight < 1 ? 1 : displaced ? 0.92 : 0.8}
            >
              {active && (
                <rect x="90" width="420" height={rh - 5} rx="10" fill={t.accent} opacity={0.35 * lift} style={{ filter: "blur(10px)" }} />
              )}
              <rect
                x="90"
                width="420"
                height={rh - 5}
                rx="10"
                fill={active ? fillRow : t.paper}
                fillOpacity={active ? highlight : 1}
                stroke={active ? t.accent : t.muted}
              />
              <circle cx="113" cy={(rh - 5) / 2} r={Math.min(13, rh * 0.3)} fill={active ? t.onAccent : t.muted} fillOpacity={active ? 0.22 : 0.7} />
              <text
                x="113"
                y={(rh - 5) / 2 + 5}
                textAnchor="middle"
                fontSize="13"
                fontWeight={650}
                fill={active && highlight > 0.5 ? txt : t.ink}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {Math.round(row) + 1}
              </text>
              <text
                x="140"
                y={(rh - 5) / 2 + 6}
                fontSize="17"
                fontWeight={active ? 650 : 450}
                fill={active && highlight > 0.5 ? txt : t.ink}
              >
                {label}
              </text>
              <text
                x="492"
                y={(rh - 5) / 2 + 5}
                textAnchor="end"
                fontSize="14"
                fill={active && highlight > 0.5 ? sub : t.inkMuted}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {active ? Math.round(420 + 640 * clamp(p)).toLocaleString("en-US") : (1000 - i * 140).toLocaleString("en-US")}
              </text>
              {active && (
                <path
                  d={`M${470 - 6} ${(rh - 5) / 2 + 4}l6 -7l6 7`}
                  fill="none"
                  stroke={sub}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(-58 -1)"
                  opacity={highlight * (1 - 0.6 * phase(progress, 0.9, 1))}
                />
              )}
            </g>
          );
        })
        .sort(
          (a, b) =>
            Number(a.key === String(from)) - Number(b.key === String(from)),
        )}
    </Canvas>
  );
}

/** Form contracts into an envelope, seals and departs. */
function FormSendFlight({ recipient = "hello@studio.co", message = "Let's make something great.", sendLabel = "Send", sentLabel = "Sent", style, ...props
}: InventoryProps & {recipient?: string; message?: string; sendLabel?: string; sentLabel?: string}) {
  const fx = useInv(props), t = fx.c, p = fx.t;
  const collapse = smooth(phase(p, .38, .56)), fold = smooth(phase(p, .56, .67));
  const fly = phase(p, .70, .88), done = out(phase(p, .87, .97));
  const w = lerp(410, 156, collapse), h = lerp(216, 96, collapse);
  const x = 300 + 430*fly*fly, y = 130 - 235*fly*fly;
  const content = 1 - smooth(phase(p, .38, .46));
  const press = Math.sin(phase(p, .31, .38)*Math.PI);
  const lines = message.match(/.{1,32}(?:\s|$)|.{1,32}/g) ?? [];
  return <Canvas fx={fx} style={style} label="Form folds into an envelope and sends">
    <g transform={`translate(${x} ${y}) rotate(${-18*fly})`} opacity={1-phase(p,.87,.90)}>
      <rect x={-w/2} y={-h/2} width={w} height={h} rx={lerp(14,6,collapse)} fill={t.paper} stroke={t.accent} strokeWidth={2} />
      <g opacity={content}>
        <text x={-181} y={-72} fontSize={12} fill={t.inkMuted}>TO</text>
        <text x={-150} y={-72} fontSize={14} fill={t.ink}>{recipient.slice(0,42)}</text>
        <path d="M-181 -55H181" stroke={t.muted} />
        {lines.slice(0,2).map((line,i) => <text key={i} x={-181} y={-25+i*23} fontSize={17} fill={t.ink}>{line.slice(0,Math.ceil(phase(p,.04,.28)*line.length))}</text>)}
        <g transform={`translate(126 ${68+press*3}) scale(${1-.06*press})`}>
          <rect x={-55} y={-18} width={110} height={36} rx={8} fill={t.accent} />
          <text textAnchor="middle" y={5} fill={t.onAccent} fontSize={14}>{sendLabel}</text>
        </g>
      </g>
      <g opacity={smooth(phase(p,.49,.56))}>
        <path d={`M${-w/2} ${h/2}L0 0L${w/2} ${h/2}`} fill={t.muted} stroke={t.accent} strokeWidth={1.5} />
        <path d={`M${-w/2} ${-h/2}L0 ${lerp(-h/2,12,fold)}L${w/2} ${-h/2}Z`} fill={t.accent} stroke={t.accent} strokeWidth={2} strokeLinejoin="round" />
      </g>
    </g>
    <g opacity={done} transform={`translate(300 ${130+8*(1-done)})`}>
      <circle cy={-10} r={23} fill={t.accent} />
      <Tick x={0} y={-10} p={done} color={t.onAccent} />
      <text y={40} textAnchor="middle" fontSize={24} fontWeight={600} fill={t.ink}>{sentLabel}</text>
    </g>
  </Canvas>;
}

/** Timed cards land behind a folder rim, producing contact pulses. */
function FolderCatch({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  count = 5,
  label = "Inbox",
}: InventoryProps & { count?: number; label?: string }) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    n = Math.max(1, Math.min(24, Math.round(count))),
    p = clamp(progress);
  let hits = 0,
    pulse = 0;
  const cards = Array.from({ length: n }, (_, i) => {
    const a = 0.02 + (i * 0.48) / n,
      q = phase(p, a, a + 0.3);
    if (q >= 0.82) hits++;
    pulse += Math.max(0, 1 - Math.abs(q - 0.84) * 10);
    return (
      <g
        key={i}
        opacity={q > 0 && q < 1 ? 1 : 0}
        transform={`translate(${lerp(130 + (i % 3) * 165, 300, out(q))} ${lerp(-50, 205, q * q)}) rotate(${(1 - q) * (i % 2 ? 24 : -24)})`}
      >
        <Envelope x={-38} y={-24} w={76} h={48} color={t.ink} fill={t.paper} />
      </g>
    );
  });
  return (
    <Canvas fx={fx} style={style} label="Mail lands in folder">
      <path
        d="M180 114V96Q180 88 190 88H255L274 108H410Q420 108 420 118V225H180Z"
        fill={t.muted}
        stroke={t.accent}
      />
      {cards}
      <g transform={`translate(0 ${Math.min(4, pulse * 3)})`}>
        <path d="M172 137H428L413 231H187Z" fill={t.accent} />
        <text
          x="300"
          y="179"
          textAnchor="middle"
          fill={t.onAccent}
          fontSize="24"
          fontWeight="600"
        >
          {label}
        </text>
        <text x="300" y="209" textAnchor="middle" fill={t.onAccent} fontSize="15">
          {hits} / {n}
        </text>
      </g>
    </Canvas>
  );
}

/** Sent/delivered/seen checks, followed by expansion of the message body. */
function DeliveryStatus({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  subject = "Your next project",
  body = ["Everything is ready.", "Let’s bring the idea to life."],
  labels = ["Sent", "Delivered", "Seen"],
}: InventoryProps & {
  subject?: string;
  body?: string[];
  labels?: [string, string, string];
}) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    p = clamp(progress),
    expand = smooth(phase(p, 0.7, 0.98));
  return (
    <Canvas fx={fx} style={style} label="Delivery status and body expansion">
      <rect
        x="92"
        y="42"
        width="416"
        height={92 + 105 * expand}
        rx="13"
        fill={t.paper}
        stroke={t.muted}
        strokeWidth="2"
      />
      <text x="115" y="72" fill={t.ink} fontSize="21" fontWeight="600">
        {subject}
      </text>
      {labels.map((l, i) => {
        const q = out(phase(p, 0.08 + i * 0.25, 0.22 + i * 0.25));
        return (
          <g key={i}>
            <circle
              cx={129 + i * 130}
              cy="108"
              r="12"
              fill={q > 0 ? t.accent : t.muted}
            />
            <Tick x={129 + i * 130} y={108} p={q} color={t.onAccent} />
            <text
              x={149 + i * 130}
              y="113"
              fontSize="13"
              fill={t.ink}
              opacity={0.35 + 0.65 * q}
            >
              {l}
            </text>
          </g>
        );
      })}
      <g opacity={expand}>
        <path d="M115 139H485" stroke={t.muted} />
        {body.map((line, i) => (
          <text key={i} x="115" y={164 + i * 24} fill={t.ink} fontSize="15">
            {line}
          </text>
        ))}
      </g>
    </Canvas>
  );
}

type CandleDatum = {
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
};
const exampleCandles: CandleDatum[] = Array.from({ length: 25 }, (_, i) => {
  const o = 40 + i * 1.6 + Math.sin(i * 1.1) * 5,
    c = 40 + (i + 1) * 1.6 + Math.sin((i + 1) * 1.1) * 5;
  return {
    open: o,
    close: c,
    high: Math.max(o, c) + 3,
    low: Math.min(o, c) - 3,
    volume: 10 + ((i * 13) % 28),
  };
});
/** Supplied OHLC data, candle-by-candle draw, live price and volume HUD. */
function CandlestickHUD({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  data = exampleCandles,
}: InventoryProps & { data?: CandleDatum[] }) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    p = clamp(progress),
    n = data.length,
    lo = n ? Math.min(...data.map((d) => d.low)) : 0,
    hi = n ? Math.max(...data.map((d) => d.high)) : 1,
    y = (v: number) => 205 - ((v - lo) / Math.max(1e-8, hi - lo)) * 144,
    step = 496 / Math.max(1, n),
    cursor = Math.min(n - 1, Math.floor(p * n)),
    active = data[cursor];
  return (
    <Canvas fx={fx} style={style} label="Candlestick chart">
      <path
        d="M50 60V210H550M50 110H550M50 160H550"
        stroke={t.muted}
        fill="none"
      />
      {data.map((d, i) => {
        const q = clamp(p * n - i),
          x = 50 + step * (i + 0.5),
          close = lerp(d.open, d.close, q),
          col = d.close >= d.open ? t.accent : t.ink;
        return (
          <g key={i} opacity={q > 0 ? 1 : 0}>
            <path
              d={`M${x} ${lerp(y(d.open), y(d.high), q)}V${lerp(y(d.open), y(d.low), q)}`}
              stroke={col}
              strokeWidth="1.3"
            />
            <rect
              x={x - step * 0.28}
              y={Math.min(y(d.open), y(close))}
              width={step * 0.56}
              height={Math.max(1, Math.abs(y(d.open) - y(close)))}
              fill={col}
            />
            <rect
              x={x - step * 0.28}
              y={244 - (d.volume ?? 10) * 0.5 * q}
              width={step * 0.56}
              height={(d.volume ?? 10) * 0.5 * q}
              fill={col}
              opacity=".35"
            />
          </g>
        );
      })}
      <text x="50" y="31" fontSize="14" fill={t.ink}>
        {active && p > 0
          ? `O ${active.open.toFixed(1)}   H ${active.high.toFixed(1)}   L ${active.low.toFixed(1)}   C ${lerp(active.open, active.close, clamp(p * n - cursor)).toFixed(1)}`
          : "OHLC / awaiting first candle"}
      </text>
    </Canvas>
  );
}

const exampleSeries = [
  28, 34, 31, 40, 38, 45, 42, 56, 50, 63, 58, 72, 68, 74, 69, 82, 78, 91,
];
/** Partial series path with interpolated tip, camera tracking and fixed HUD. */
function TrackingLineChart({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  values = exampleSeries,
  format = (v: number) => v.toFixed(1),
}: InventoryProps & { values?: number[]; format?: (value: number) => string }) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    p = clamp(progress),
    id = uid(useId()),
    n = values.length,
    lo = n ? Math.min(...values) : 0,
    hi = n ? Math.max(...values) : 1,
    point = (i: number) => ({
      x: 60 + (i * 900) / Math.max(1, n - 1),
      y: 210 - (150 * ((values[i] ?? 0) - lo)) / Math.max(1e-8, hi - lo),
    }),
    position = p * Math.max(0, n - 1),
    i = Math.floor(position),
    a = point(i),
    b = point(Math.min(n - 1, i + 1)),
    x = lerp(a.x, b.x, position - i),
    y = lerp(a.y, b.y, position - i),
    pan = Math.max(0, x - 420),
    points = Array.from({ length: Math.min(n, i + 1) }, (_, j) => point(j)),
    d =
      points.map((pt, j) => `${j ? "L" : "M"}${pt.x} ${pt.y}`).join(" ") +
      (points.length ? `L${x} ${y}` : "");
  const current = n ? lerp(values[i], values[Math.min(n - 1, i + 1)], position - i) : 0;
  const first = n ? values[0] : 0;
  const delta = first ? ((current - first) / Math.abs(first)) * 100 : 0;
  const pulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 10);
  return (
    <Canvas fx={fx} style={style} label="Tracking line chart">
      <defs>
        <clipPath id={id}>
          <rect x="40" y="52" width="520" height="175" />
        </clipPath>
        <linearGradient id={id + "area"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.accent} stopOpacity=".28" />
          <stop offset="1" stopColor={t.accent} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + "fade"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".12" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={id + "m"}>
          <rect x="40" y="52" width="520" height="175" fill={`url(#${id}fade)`} />
        </mask>
      </defs>
      <g clipPath={`url(#${id})`} mask={`url(#${id}m)`}>
        <g transform={`translate(${-pan} 0)`}>
          {Array.from({ length: 13 }, (_, j) => (
            <path key={j} d={`M${60 + j * 80} 52V225`} stroke={t.muted} strokeDasharray="2 4" />
          ))}
          {[70, 120, 170, 220].map((v) => (
            <path key={v} d={`M0 ${v}H1000`} stroke={t.muted} />
          ))}
          {n > 0 && (
            <>
              <path d={`${d}L${x} 225L60 225Z`} fill={`url(#${id}area)`} />
              <path d={d} stroke={t.accent} fill="none" strokeWidth="8" opacity=".18" strokeLinejoin="round" style={{ filter: "blur(4px)" }} />
              <path d={d} stroke={t.accent} fill="none" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
              <path d={`M${x} ${y}V225`} stroke={t.accent} strokeDasharray="3 4" opacity=".45" />
              <circle cx={x} cy={y} r={9 + 6 * pulse} fill={t.accent} opacity={0.18 * (1 - pulse) + 0.06} />
              <circle cx={x} cy={y} r="6" fill={t.paper} stroke={t.accent} strokeWidth="3" />
            </>
          )}
        </g>
      </g>
      <g>
        <circle cx="48" cy="27" r="4" fill={t.accent} opacity={0.5 + 0.5 * pulse} />
        <text x="60" y="32" fontSize="13" letterSpacing="2" fill={t.inkMuted}>
          LIVE SERIES
        </text>
      </g>
      <text x="556" y="34" textAnchor="end" fontSize="26" fontWeight="650" fill={t.ink} style={{ fontVariantNumeric: "tabular-nums" }}>
        {n ? format(current) : "No data"}
      </text>
      {n > 1 && (
        <text x="556" y="50" textAnchor="end" fontSize="12" fill={delta >= 0 ? t.accent : t.inkMuted} style={{ fontVariantNumeric: "tabular-nums" }}>
          {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
        </text>
      )}
    </Canvas>
  );
}

/** Every arriving token increments the counter and the pot fill together. */
function TokenPotFill({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  amounts = [10, 15, 10, 20, 15, 30],
  format = (v: number) => String(v),
}: InventoryProps & { amounts?: number[]; format?: (v: number) => string }) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    p = clamp(progress),
    total = amounts.reduce((s, v) => s + Math.max(0, v), 0);
  let value = 0;
  const coins = amounts.map((v, i) => {
    const start = 0.02 + (i * 0.54) / Math.max(1, amounts.length),
      q = phase(p, start, start + 0.28),
      arrival = phase(q, 0.94, 1);
    value += Math.max(0, v) * arrival;
    const x = lerp(i % 2 ? 520 : 80, 300, q),
      y = lerp(50, 158, q) - Math.sin(q * Math.PI) * 53;
    return (
      <g
        key={i}
        opacity={q > 0 && q < 1 ? 1 : 0}
        transform={`translate(${x} ${y}) rotate(${q * 240})`}
      >
        <circle r="15" fill={t.secondary} stroke={t.ink} />
        <path d="M-5 0H5M0 -6V6" stroke={t.ink} strokeWidth="2" />
      </g>
    );
  });
  const fill = total ? value / total : 0;
  return (
    <Canvas fx={fx} style={style} label="Token pot fill">
      <rect
        x="216"
        y="78"
        width="168"
        height="151"
        rx="17"
        fill={t.paper}
        stroke={t.accent}
        strokeWidth="2"
      />
      <rect
        x="226"
        y={219 - 129 * fill}
        width="148"
        height={129 * fill}
        rx="8"
        fill={t.accent}
        opacity=".32"
      />
      {coins}
      <path
        d="M209 79H391"
        stroke={t.ink}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <text
        x="300"
        y="178"
        textAnchor="middle"
        fontSize="38"
        fontWeight="650"
        fill={t.ink}
      >
        {format(value)}
      </text>
      <text x="300" y="204" textAnchor="middle" fontSize="12" fill={t.ink}>
        ACCUMULATED
      </text>
    </Canvas>
  );
}

/** Sequential time segments followed by an explicitly two-point rise. */
type TimelineSegment = { label: string; color?: string };
type TimelineRiseProps = InventoryProps & {
  labels?: string[]; segments?: TimelineSegment[]; increase?: number;
  fromValue?: number; toValue?: number; unit?: string;
  showSegments?: boolean; showAxes?: boolean; showArea?: boolean; showValue?: boolean;
  riseStart?: number; riseEnd?: number; segmentEnd?: number;
  chartHeight?: number; lineWidth?: number;
  format?: (value: number) => string;
};
/** Standalone SVG timeline rail; compose it inside any SVG viewBox. */
function TimelineSegments({ progress, segments, x = 70, y = 35, width = 460, color = "#FB7501", muted = "#F6E7C1", ink = "#FB4001" }: {
  progress: number; segments: TimelineSegment[]; x?: number; y?: number; width?: number; color?: string; muted?: string; ink?: string;
}) {
  const cell = width / Math.max(1, segments.length), gap = Math.min(9, cell * .15);
  return <g transform={`translate(${x} ${y})`}>{segments.map((segment, i) => {
    const q = out(clamp(progress * segments.length - i));
    return <g key={i} transform={`translate(${i * cell} 0)`}>
      <rect width={Math.max(0, cell - gap)} height={10} rx={3} fill={muted} />
      <rect width={Math.max(0, cell - gap) * q} height={10} rx={3} fill={segment.color ?? color} />
      <text y={31} fontSize={12} fill={ink}>{segment.label}</text>
    </g>;
  })}</g>;
}
/** Standalone SVG growth plot, independent of the timeline rail. */
function RisePlot({ progress, fromValue = 0, toValue = 86, x = 70, y = 219, width = 460, height = 100, color = "#FB7501", muted = "#F6E7C1", ink = "#FB4001", lineWidth = 4, showAxes = true, showArea = true }: {
  progress: number; fromValue?: number; toValue?: number; x?: number; y?: number; width?: number; height?: number; color?: string; muted?: string; ink?: string; lineWidth?: number; showAxes?: boolean; showArea?: boolean;
}) {
  const q = smooth(progress), descending = toValue < fromValue;
  const startY = descending ? y - height : y, endY = toValue === fromValue ? startY : descending ? y : y - height;
  const tipX = x + width * q, tipY = lerp(startY, endY, q);
  return <g>
    {showAxes && <path d={`M${x} ${y-height}V${y}H${x+width}`} stroke={muted} fill="none" />}
    {showArea && <path d={`M${x} ${y}V${startY}L${tipX} ${tipY}V${y}Z`} fill={color} opacity={.12} />}
    <path d={`M${x} ${startY}L${tipX} ${tipY}`} stroke={color} strokeWidth={lineWidth} fill="none" strokeLinecap="round" />
    <path d={`M${tipX} ${tipY}V${y}`} stroke={color} opacity={.3} strokeDasharray="3 5" />
    <circle cx={tipX} cy={tipY} r={5} fill={ink} />
  </g>;
}

/** Accelerated fall, contact squash, rebound and settle, anchored at the floor. */
function LogoLanding({
  progress: rawProgress,
  theme,
  style,
  palette,
  accent,
  fontFamily,
  background,
  scale,
  speed,
  delay,
  grain,
  grid,
  tokens,
  children,
}: InventoryProps & { children?: React.ReactNode }) {
  const fx = useInv({ progress: rawProgress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens });
  const progress = fx.t;
  const t = fx.c,
    p = clamp(progress),
    fall = phase(p, 0.07, 0.38),
    rebound = phase(p, 0.38, 0.84),
    impact =
      p < 0.38 ? 0 : Math.sin(rebound * 4 * Math.PI) * Math.exp(-rebound * 6),
    y = p < 0.38 ? -220 * (1 - fall * fall) : -Math.abs(impact) * 40,
    sx = p < 0.38 ? 0.84 : 1 + 0.28 * impact,
    sy = p < 0.38 ? 1.18 : 1 - 0.24 * impact,
    contact = p < 0.38 ? fall * fall : 1 - Math.abs(impact) * 0.6;
  return (
    <EffectRoot fx={fx}>
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "79%",
          width: 150 * (0.4 + 0.6 * contact),
          height: 16,
          transform: "translate(-50%,-50%)",
          borderRadius: "50%",
          background: `radial-gradient(closest-side, ${alpha(t.shadow, fx.mode === "dark" ? 0.6 : 0.28)}, transparent)`,
          opacity: 0.2 + 0.8 * contact,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "18%",
          right: "18%",
          top: "79%",
          height: 1,
          background: t.muted,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "79%",
          transform: "translate(-50%,-100%)",
        }}
      >
        <div
          style={{
            width: 120,
            height: 120,
            transformOrigin: "50% 100%",
            transform: `translateY(${y}px) scale(${sx},${sy})`,
          }}
        >
          {children ?? (
            <svg width="120" height="120" viewBox="0 0 120 120">
              <rect
                x="4"
                y="4"
                width="112"
                height="112"
                rx="25"
                fill={t.accent}
              />
              <path
                d="M35 78V42L60 66L85 42V78"
                fill="none"
                stroke={t.onAccent}
                strokeWidth="9"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
      </div>
    </div>
    </EffectRoot>
  );
}

/** Browser shell resolves into a device; dark/network condition rows follow. */
type DeviceSize = { width: number; height: number; radius?: number };
type DeviceCondition = { label: string; at?: number; passed?: boolean };
type DeviceConditionsProps = InventoryProps & {
  labels?: string[]; conditions?: DeviceCondition[]; fromDevice?: DeviceSize; toDevice?: DeviceSize;
  morphStart?: number; morphEnd?: number; checksStart?: number;
  showConditions?: boolean; darkScreen?: boolean;
  children?: React.ReactNode;
};
/** A responsive device shell. Children fill its screen and resize with the shell. */
function DeviceFrame({ width, height, radius = 16, color = "#FB7501", surface = "#FFFFFE", children }: DeviceSize & {color?: string; surface?: string; children?: React.ReactNode}) {
  return <div style={{width, height, borderRadius: radius, border: `2px solid ${color}`, background: surface, padding: 12, boxSizing: "border-box", overflow: "hidden", display: "flex", flexDirection: "column", gap: 14}}>
    <div style={{display: "flex", gap: 4}}>{[0,1,2].map(i => <span key={i} style={{width: 4, height: 4, borderRadius: "50%", background: color}} />)}</div>
    <div style={{flex: 1, minHeight: 0, overflow: "hidden"}}>{children}</div>
    <div style={{width: 30, height: 3, borderRadius: 3, background: color, alignSelf: "center"}} />
  </div>;
}
/** Independent SVG checklist with per-row timing and passed/failed states. */
function ConditionChecklist({ progress, conditions, x = 325, y = 100, color = "#FB7501", ink = "#FB4001", onAccent = "#FFFFFE", start = .64 }: {
  progress: number; conditions: DeviceCondition[]; x?: number; y?: number; color?: string; ink?: string; onAccent?: string; start?: number;
}) {
  const spacing = Math.min(46, 160 / Math.max(1, conditions.length));
  return <g transform={`translate(${x} ${y})`}>{conditions.map((condition, i) => {
    const at = condition.at ?? start + i * Math.max(0, .9-start) / Math.max(1, conditions.length);
    const q = out(phase(progress, at, at + .09));
    return <g key={i} opacity={q} transform={`translate(${12*(1-q)} ${i*spacing})`}>
      <circle r={10} fill={color} />
      {condition.passed === false ? <path d="M-3 -3L3 3M3 -3L-3 3" stroke={onAccent} strokeWidth={2} /> : <Tick x={0} y={0} p={q} color={onAccent} />}
      <text x={22} y={5} fill={ink} fontSize={15}>{condition.label}</text>
    </g>;
  })}</g>;
}

const INVENTORY_ADDITIONS = [
  { id: "word-gap-insert", name: "Word Gap Insert", component: WordGapInsert },
  { id: "glyph-selection", name: "Glyph Selection", component: GlyphSelection },
  { id: "proof-stack-tumble", name: "Proof Stack Tumble", component: ProofStackTumble },
  { id: "selection-roulette", name: "Selection Roulette", component: SelectionRoulette },
  {
    id: "leaderboard-promotion",
    name: "Leaderboard Promotion",
    component: LeaderboardPromotion,
  },
  { id: "form-send-flight", name: "Form Send Flight", component: FormSendFlight },
  { id: "folder-catch", name: "Folder Catch", component: FolderCatch },
  { id: "delivery-status", name: "Delivery Status", component: DeliveryStatus },
  { id: "candlestick-hud", name: "Candlestick HUD", component: CandlestickHUD },
  { id: "tracking-line-chart", name: "Tracking Line Chart", component: TrackingLineChart },
  { id: "token-pot-fill", name: "Token Pot Fill", component: TokenPotFill },
  { id: "logo-landing", name: "Logo Landing", component: LogoLanding },
] as const;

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

type FormSendFlightElementProps = {
  sendLabel?: string;
  sentLabel?: string;
  recipient?: string;
  message?: string;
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

export const FormSendFlightElement: React.FC<FormSendFlightElementProps> = ({
  sendLabel = "Send",
  sentLabel = "Sent",
  recipient = "hello@studio.co",
  message = "Let’s make something great.",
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
      <FormSendFlight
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
        sendLabel={sendLabel}
        sentLabel={sentLabel}
        recipient={recipient}
        message={message}
      />
    </div>
  );
};
