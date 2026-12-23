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

/* ---- inlined from ReviewEffects.tsx (verbatim) ---- */

type RevealProps = EffectBaseProps & { children: React.ReactNode };
const fill: React.CSSProperties = { position: "absolute", inset: 0 };

/* ---------------------------------------------------------- NoiseDissolve */
type NoiseDissolveProps = Omit<RevealProps, "grain"> & {
  seed?: number;
  /** Noise frequency (0.05 coarse … 1 fine). Default 0.48. */
  noiseScale?: number;
  /**
   * Legacy: `grain` used to mean noise frequency on this effect, and a number
   * here is still read that way. Film grain needs a background; use `noiseScale` for frequency.
   */
  grain?: number | boolean;
};
/** Content breaks up into fractal noise and disappears (progress 1 = gone). */
function NoiseDissolve(props: NoiseDissolveProps) {
  const { children, seed = 18 } = props;
  const legacyFreq = typeof props.grain === "number" && props.noiseScale === undefined;
  const freq = props.noiseScale ?? (legacyFreq ? (props.grain as number) : 0.48);
  const fx = useEffectProps({ ...props, grain: legacyFreq ? 0 : props.grain });
  const p = ease.inOutCubic(fx.t);
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><filter id="n" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" numOctaves="3" baseFrequency="' +
    freq +
    '" seed="' +
    seed +
    '"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1 0 0 0 0"/><feComponentTransfer><feFuncA type="linear" slope="18" intercept="' +
    (1 - 19 * p) +
    '"/></feComponentTransfer></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>';
  const mask = p > 0 ? 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")' : undefined;
  return (
    <EffectRoot fx={fx}>
      <div
        style={{
          opacity: fx.t >= 1 ? 0 : 1,
          maskImage: mask,
          WebkitMaskImage: mask,
          maskSize: "512px 512px",
          WebkitMaskSize: "512px 512px",
          filter: p > 0 && p < 1 ? `contrast(${1 + 0.15 * p})` : undefined,
        }}
      >
        {children}
      </div>
    </EffectRoot>
  );
}

/* ------------------------------------------------------------- LiquidWipe */
type LiquidWipeProps = RevealProps & {
  origin?: [number, number];
  waves?: number;
  /** Accent wave that leads the reveal. Default true. */
  lead?: boolean;
  color?: string;
};
/** An organic blob grows from the origin; an accent wave runs just ahead of it. */
function LiquidWipe(props: LiquidWipeProps) {
  const { children, origin = [0.5, 0.5], waves = 3, lead = true } = props;
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const fx = useEffectProps(props);
  const p = ease.inOutCubic(fx.t);
  const leadColor = props.color ?? fx.roles.accent;
  const poly = (grow: number, wobble: number) =>
    Array.from({ length: 120 }, (_, i) => {
      const a = (i * Math.PI) / 60;
      const r =
        grow *
        1.8 *
        (1 + wobble * (0.12 * Math.sin(a * waves + fx.t * 5) + 0.06 * Math.cos(a * (waves + 2) - fx.t * 7)));
      return origin[0] + r * Math.cos(a) + "," + (origin[1] + r * Math.sin(a));
    }).join(" ");
  const done = fx.t >= 1;
  return (
    <EffectRoot fx={fx}>
      <div style={{ position: "relative" }}>
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
          <clipPath id={id + "a"} clipPathUnits="objectBoundingBox">
            <polygon points={poly(p, 1)} />
          </clipPath>
          <clipPath id={id + "b"} clipPathUnits="objectBoundingBox">
            <polygon points={poly(Math.min(1, p * 1.1 + 0.03 * Math.sin(Math.PI * p)), 1.3)} />
          </clipPath>
        </svg>
        <div style={{ visibility: "hidden" }}>{children}</div>
        {lead && !done && p > 0 && (
          <div style={{ ...fill, background: leadColor, clipPath: `url(#${id}b)` }} />
        )}
        <div style={{ ...fill, clipPath: done ? undefined : `url(#${id}a)`, opacity: p > 0 ? 1 : 0 }}>{children}</div>
      </div>
    </EffectRoot>
  );
}

/* ----------------------------------------------------------- DitherReveal */
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
type DitherRevealProps = RevealProps & {
  columns?: number;
  rows?: number;
  seed?: number;
  /** "bayer" ordered dither (default) or "random" cells (legacy look). */
  pattern?: "bayer" | "random";
  /** Sweep direction of the reveal front. Default "left". */
  from?: "left" | "none";
};
/** Content appears through a coarse dither pattern that sweeps across it. */
function DitherReveal(props: DitherRevealProps) {
  const { children, columns = 64, rows = 20, seed = 1, pattern = "bayer", from = "left" } = props;
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const fx = useEffectProps(props);
  const p = ease.inOutCubic(fx.t);
  const done = fx.t >= 1;
  return (
    <EffectRoot fx={fx}>
      <div style={{ clipPath: done ? undefined : `url(#${id})` }}>
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            {!done &&
              Array.from({ length: columns * rows }, (_, i) => {
                const cx = i % columns,
                  cy = Math.floor(i / columns);
                const threshold =
                  pattern === "bayer"
                    ? (BAYER4[(cy % 4) * 4 + (cx % 4)] + 0.5) / 16
                    : hash01(i, seed);
                const sweep = from === "left" ? cx / columns : 0;
                const local = from === "left" ? clamp01(p * 1.6 - sweep * 0.6) : p;
                return threshold < local ? (
                  <rect
                    key={i}
                    x={cx / columns}
                    y={cy / rows}
                    width={1.002 / columns}
                    height={1.002 / rows}
                  />
                ) : null;
              })}
          </clipPath>
        </svg>
        {children}
      </div>
    </EffectRoot>
  );
}

/* -------------------------------------------------------------- PaperFlip */
/** Tiles flip down from their top edge in sequence, with paper shading and a spring settle. */
function PaperFlip(props: RevealProps & { columns?: number; stagger?: number; gap?: number }) {
  const { children, columns = 4, stagger = 0.5, gap = 4 } = props;
  const fx = useEffectProps(props);
  const tiles = React.Children.toArray(children);
  return (
    <EffectRoot fx={fx}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(" + columns + ", minmax(max-content, 1fr))", gap }}>
        {tiles.map((tile, i) => {
          const t = clamp01((fx.t - (stagger * i) / Math.max(1, tiles.length - 1)) / (1 - stagger));
          const s = spring01(t, springs.soft);
          const angle = -92 * (1 - s);
          return (
            <div
              key={i}
              style={{
                position: "relative",
                transformOrigin: "top",
                opacity: clamp01(t * 6),
                transform: "perspective(520px) rotateX(" + angle + "deg)",
              }}
            >
              {tile}
              <div
                style={{
                  ...fill,
                  pointerEvents: "none",
                  background: "linear-gradient(180deg, #0000, #000)",
                  opacity: 0.35 * Math.min(1, Math.abs(angle) / 60),
                }}
              />
            </div>
          );
        })}
      </div>
    </EffectRoot>
  );
}

/* -------------------------------------------------------------------- CRT */
type CRTProps = Omit<EffectBaseProps, "progress"> & {
  children: React.ReactNode;
  /** Optional; drives the rolling bar and flicker. Static when omitted. */
  progress?: number;
  split?: number;
  pitch?: number;
  /** Corner vignette strength 0..1. Default 0.6. */
  vignette?: number;
};
/** Chromatic split, scanlines, vignette and a rolling refresh bar. */
function CRT(props: CRTProps) {
  const { children, split = 2, pitch = 4, vignette = 0.6 } = props;
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const fx = useEffectProps({ ...props, progress: props.progress ?? 0 });
  const animated = props.progress !== undefined;
  const bar = lerp(-20, 120, (fx.t * 2) % 1);
  return (
    <EffectRoot fx={fx}>
      <div style={{ position: "relative", overflow: "hidden", borderRadius: "inherit" }}>
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
          <filter id={id}>
            <feOffset dx={split} />
            <feColorMatrix values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="red" />
            <feOffset in="SourceGraphic" dx={-split} />
            <feColorMatrix values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" />
            <feBlend in2="red" mode="screen" />
          </filter>
        </svg>
        <div style={{ filter: "url(#" + id + ")" }}>{children}</div>
        <div
          style={{
            ...fill,
            pointerEvents: "none",
            background:
              "repeating-linear-gradient(0deg,#0006 0px,#0006 1px,transparent 1px,transparent " + pitch + "px)",
            boxShadow: `inset 0 0 ${60 * vignette}px ${alpha("#000000", 0.7 * vignette)}`,
          }}
        />
        {animated && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              height: "18%",
              top: bar + "%",
              pointerEvents: "none",
              background: "linear-gradient(transparent, #ffffff1c, transparent)",
            }}
          />
        )}
      </div>
    </EffectRoot>
  );
}

/* ---------------------------------------------------------- FisheyePicker */
type FisheyePickerProps = Omit<EffectBaseProps, "progress"> & {
  /** Fractional index of the focused item. */
  position?: number;
  /** Alternative to `position`: 0..1 maps to the first..last item. */
  progress?: number;
  items: React.ReactNode[];
  spacing?: number;
  /** Draw accent guide lines around the focus slot. Default true. */
  guides?: boolean;
};
/** A drum picker: items curve away from a focus slot with depth, blur and fade. */
function FisheyePicker(props: FisheyePickerProps) {
  const { items, spacing = 66, guides = true } = props;
  const fx = useEffectProps({ ...props, progress: props.progress ?? 0 });
  const position =
    props.position ?? (props.progress !== undefined ? ease.inOutCubic(fx.t) * Math.max(0, items.length - 1) : 0);
  return (
    <EffectRoot fx={fx}>
      <div style={{ position: "relative", width: "100%", height: spacing * 5, overflow: "hidden" }}>
        {guides && (
          <div
            style={{
              position: "absolute",
              left: "8%",
              right: "8%",
              top: "50%",
              height: spacing * 0.98,
              transform: "translateY(-50%)",
              borderTop: `1px solid ${alpha(fx.roles.accent, 0.5)}`,
              borderBottom: `1px solid ${alpha(fx.roles.accent, 0.5)}`,
              background: alpha(fx.roles.accent, 0.05),
            }}
          />
        )}
        {items.map((item, i) => {
          const angle = (i - position) * 0.51;
          if (Math.abs(angle) >= Math.PI / 2) return null;
          const focus = Math.cos(angle),
            y = (Math.sin(angle) * spacing) / 0.51;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: "50%",
                textAlign: "center",
                opacity: focus ** 2,
                filter: focus < 0.995 ? "blur(" + (1 - focus) * 2.4 + "px)" : undefined,
                transform:
                  "translateY(-50%) translateY(" +
                  y +
                  "px) perspective(750px) rotateX(" +
                  (-angle * 180) / Math.PI +
                  "deg) scale(" +
                  (0.7 + 0.34 * focus) +
                  ")",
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

/* --------------------------------------------------------- HalftoneStairs */
type HalftoneStairsProps = EffectBaseProps & {
  color?: string;
  dot?: string;
  steps?: number;
  /** Dot pitch in px. Default 8. */
  pitch?: number;
};
/** Halftone columns rise as a staircase from the bottom edge. Fills its parent. */
function HalftoneStairs(props: HalftoneStairsProps) {
  const { steps = 9, pitch = 8 } = props;
  const fx = useEffectProps(props);
  const color = props.color ?? fx.roles.accent;
  const dot = props.dot ?? fx.roles.tertiary;
  const n = Math.max(1, Math.round(steps));
  return (
    <EffectRoot fx={fx} align="stretch">
      <div style={{ position: "absolute", inset: 0, display: "flex", pointerEvents: "none" }}>
        {Array.from({ length: n }, (_, i) => {
          const p = ease.outQuart(phase(fx.t * 1.6 - (0.6 * i) / Math.max(1, n - 1), 0, 1));
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: 100 * p + "%",
                alignSelf: "end",
                backgroundColor: color,
                backgroundImage: `radial-gradient(${dot} ${pitch * 0.19}px, transparent ${pitch * 0.22}px)`,
                backgroundSize: `${pitch}px ${pitch}px`,
                boxShadow: p > 0 ? `inset 0 2px 0 ${alpha(dot, 0.6)}` : undefined,
              }}
            />
          );
        })}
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

type FisheyePickerElementProps = {
  labels?: string[];
  items?: React.ReactNode[];
  position?: number;
  spacing?: number;
  guides?: boolean;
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

export const FisheyePickerElement: React.FC<FisheyePickerElementProps> = ({
  labels = ["Brand","Motion","Launch","Product","Social","Story","System"],
  items,
  position,
  spacing = 66,
  guides = true,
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
      <FisheyePicker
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
        position={position}
        spacing={spacing}
        guides={guides}
        items={items ?? labels.map((w, j) => (
          <div key={w} style={{ display: "inline-flex", alignItems: "center", gap: 14, fontSize: 40, fontWeight: 650, letterSpacing: "-0.03em", color: roles.ink }}>
            <Glyph kind={j} size={26} color={roles.accent} />
            {w}
          </div>
        ))} 
      />
    </div>
  );
};
