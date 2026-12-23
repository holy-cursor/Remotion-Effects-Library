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

/* ---- inlined from CornerPeel.tsx (verbatim) ---- */

type Point = [number, number];
// Clip the page against its moving diagonal crease. Reflecting the removed
// polygon across that same crease keeps the fold attached throughout the exit.
function halfPlane(points: Point[], c: number, keep: boolean): Point[] {
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length];
    const da = a[0] + a[1] - c, db = b[0] + b[1] - c;
    const inside = keep ? da <= 0 : da >= 0;
    const other = keep ? db <= 0 : db >= 0;
    const result: Point[] = inside ? [a] : [];
    if (inside !== other) {
      const t = da / (da - db);
      result.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    return result;
  });
}

function PeelingPage({ progress, children, paper, shadow, width = 640, height = 360 }: {
  progress: number; children?: React.ReactNode; paper: string; shadow: string; width?: number; height?: number;
}) {
  const id = useId().replace(/:/g, "");
  const w = Math.max(1, width), h = Math.max(1, height);
  const p = ease.inOutCubic(clamp01(progress)), c = (w + h) * (1 - p);
  const rect: Point[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const page = halfPlane(rect, c, true);
  const fold = halfPlane(rect, c, false).map(([x, y]) => [c - y, c - x]);
  return <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
    <defs>
      <clipPath id={`${id}-page`}><polygon points={page.map(v => v.join(",")).join(" ")} /></clipPath>
      <linearGradient id={`${id}-fold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={paper} /><stop offset=".8" stopColor={paper} /><stop offset="1" stopColor={shadow} stopOpacity=".35" />
      </linearGradient>
      <filter id={`${id}-shadow`} x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="3" dy="3" stdDeviation="5" floodColor={shadow} floodOpacity=".22" /></filter>
    </defs>
    {p < 1 && <foreignObject width={w} height={h} clipPath={`url(#${id}-page)`}><div style={{ position: "relative", width: w, height: h }}>{children}</div></foreignObject>}
    {p > 0 && p < 1 && <polygon points={fold.map(v => v.join(",")).join(" ")} fill={`url(#${id}-fold)`} filter={`url(#${id}-shadow)`} />}
  </svg>;
}

type CornerPeelProps = EffectBaseProps & { children?: React.ReactNode; width?: number; height?: number; backColor?: string };
function CornerPeel({ children, width = 640, height = 360, backColor, ...props }: CornerPeelProps) {
  const fx = useEffectProps(props);
  return <EffectRoot fx={{...fx, background: undefined}}><PeelingPage progress={fx.t} width={width} height={height} paper={backColor ?? fx.roles.surface} shadow={fx.roles.shadow}>
    <EffectRoot fx={{...fx, scale: 1, style: undefined, className: undefined}}>{children}</EffectRoot>
  </PeelingPage></EffectRoot>;
}

/* ---- inlined from AdditionalEffects.tsx (verbatim) ---- */

/** Legacy indices remain stable. Empty slots are effects removed from the collection. */
const EXTRA_NAMES = [
  "Masked Rise",
  "Spring Pop",
  "Typewriter",
  "Character Flip",
  "Elastic Baseline",
  "Word Slide",
  "Text Unfold",
  "Selection Highlight",
  "Outline Fill",
  "Character Scatter",
  "Pixel Cascade",
  "Card Carousel",
  "Border Runner",
  "Camera Push",
  "Parallax Stack",
  "Fan Spread",
  "Accordion",
  "",
  "Radial Shutter",
  "Checker Fold",
  "Ribbon Twist",
  "Path Follow",
  "Grid Ripple",
  "",
  "Trail Echo",
  "",
  "Perspective Tunnel",
  "Corner Peel",
  "Split Slide",
  "Concentric Zoom",
  "Wireframe Reveal",
];

type MotionProps = EffectBaseProps & {
  children?: React.ReactNode;
  /** Legacy index into EXTRA_NAMES (10–30). */
  index: number;
};

const base: React.CSSProperties = {
  position: "absolute",
  left: 0,
  top: 0,
  width: "100%",
  height: "100%",
  display: "grid",
  placeItems: "center",
  transformStyle: "preserve-3d",
};

function renderMotion(i: number, fx: ResolvedEffect, item: React.ReactNode): React.ReactNode {
  const p = fx.t;
  const q = ease.outCubic(p);
  const t = p * Math.PI * 2;
  const R = fx.roles;
  const copies = (n: number, style: (j: number) => React.CSSProperties) => (
    <>
      {Array.from({ length: n }, (_, j) => (
        <div key={j} style={{ ...base, ...style(j) }}>
          {item}
        </div>
      ))}
    </>
  );
  switch (i) {
    case 10: // Pixel Cascade: tiles drop into place top-left first
      return copies(48, (j) => {
        const col = j % 8,
          row = Math.floor(j / 8);
        const k = ease.outQuart(phase(p * 1.7 - (col + row) / 13 * 0.7, 0, 1));
        return {
          clipPath: `inset(${(row * 100) / 6}% ${100 - ((col + 1) * 100) / 8}% ${100 - ((row + 1) * 100) / 6}% ${(col * 100) / 8}%)`,
          transform: `translateY(${(1 - k) * -220}px) rotate(${(1 - k) * (hash01(j) - 0.5) * 30}deg)`,
          opacity: k,
        };
      });
    case 11: // Card Carousel: cards ride a shallow 3D ellipse
      return copies(5, (j) => {
        const a = ease.inOutCubic(p) * Math.PI * 1.3 + j * 1.2566;
        const z = Math.cos(a);
        return {
          transform: `translate(${Math.sin(a) * 190}px, ${z * 22}px) scale(${0.56 + 0.2 * z}) rotateY(${Math.sin(a) * 38}deg)`,
          zIndex: Math.round(20 + z * 10),
          filter: z < 0 ? `blur(${-z * 1.5}px) brightness(${0.85 + 0.15 * (1 + z)})` : undefined,
        };
      });
    case 12: // Border Runner: a comet of light runs the border
      return (
        <div
          style={{
            ...base,
            borderRadius: 28,
            background: R.surface,
            border: `1px solid ${alpha(R.accent, 0.2)}`,
            overflow: "hidden",
          }}
        >
          {item}
          <svg
            viewBox="0 0 400 210"
            preserveAspectRatio="none"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
          >
            {[14, 6, 2].map((width, j) => (
              <rect
                key={j}
                x="3"
                y="3"
                width="394"
                height="204"
                rx="26"
                fill="none"
                stroke={[R.accent, R.secondary, R.tertiary][j]}
                strokeWidth={width}
                opacity={[0.2, 0.65, 1][j]}
                style={{ filter: j === 0 ? "blur(6px)" : undefined }}
                pathLength="1"
                strokeDasharray=".13 .87"
                strokeDashoffset={-ease.inOutCubic(p) * 1.7}
                strokeLinecap="round"
              />
            ))}
          </svg>
        </div>
      );
    case 13: // Camera Push: exponential pull-back with lateral drift
      return (
        <div style={{ ...base, transformOrigin: "50% 50%", transform: `translateX(${115 * (1 - q)}px) scale(${Math.exp(Math.log(5) * (1 - ease.inOutCubic(p)))})` }}>
          <svg viewBox="0 0 640 360" style={{position:"absolute",inset:0,width:"100%",height:"100%",overflow:"visible"}}>
            <path d="M-640 40H1280M-640 320H1280M45 -360V720M595 -360V720" fill="none" stroke="currentColor" strokeOpacity={.2}/>
            {[65,490].map((x,i)=><g key={x}><rect x={x} y={65+i*150} width={85} height={65} rx={9} fill="none" stroke="currentColor" strokeOpacity={.4} strokeWidth={2}/><circle cx={x+42} cy={97+i*150} r={12} fill="currentColor" opacity={.2}/></g>)}
          </svg>
          {item}
        </div>
      );
    case 14: // Parallax Stack: layers separate at different rates
      return copies(4, (j) => ({
        transform: `translate(${(j - 1.5) * 60 * Math.sin(t * 0.5)}px, ${(j - 1.5) * 26 * ease.inOutCubic(p)}px) scale(${1 - j * 0.12})`,
        opacity: 1 - j * 0.2,
        filter: j > 1 ? `blur(${(j - 1) * 0.8}px)` : undefined,
        zIndex: 4 - j,
      }));
    case 15: // Fan Spread: cards fan out from a shared pivot with a spring
      return copies(7, (j) => {
        const s = spring01(stagger(p, Math.abs(j - 3), 4, 0.3), springs.soft);
        return {
          transformOrigin: "50% 115%",
          transform: `rotate(${(j - 3) * 13 * s}deg) translateY(${-j * 2}px)`,
          opacity: 0.45 + j / 13,
          filter: `brightness(${0.8 + j * 0.035})`,
        };
      });
    case 16: // Accordion: panels unfold edge to edge
    case 18: // Radial Shutter (legacy, not in gallery)
      return copies(12, (j) => ({
        clipPath: `polygon(50% 50%,${50 + 75 * Math.cos((j * Math.PI) / 6)}% ${50 + 75 * Math.sin((j * Math.PI) / 6)}%,${50 + 75 * Math.cos(((j + 1) * Math.PI) / 6)}% ${50 + 75 * Math.sin(((j + 1) * Math.PI) / 6)}%)`,
        transform: `rotate(${(1 - q) * 75}deg) scale(${q})`,
      }));
    case 19: // Checker Fold: tiles fold up in a diagonal wave
      return copies(20, (j) => {
        const k = ease.outCubic(phase(p * 2 - ((j % 5) + Math.floor(j / 5)) * 0.13, 0, 1));
        return {
          clipPath: `inset(${Math.floor(j / 5) * 25}% ${100 - ((j % 5) + 1) * 20}% ${75 - Math.floor(j / 5) * 25}% ${(j % 5) * 20}%)`,
          transform: `perspective(600px) rotateX(${(1 - k) * 90}deg)`,
          filter: `brightness(${0.6 + 0.4 * k})`,
        };
      });
    case 20: // Ribbon Twist (legacy, not in gallery)
      return copies(15, (j) => ({
        clipPath: `inset(${(j * 100) / 15}% 0 ${100 - ((j + 1) * 100) / 15}% 0)`,
        transform: `translateX(${Math.sin(j * 0.45 + t) * 25 * (1 - p)}px) rotateY(${Math.sin(j * 0.4 + t) * 55 * (1 - p)}deg)`,
      }));
    case 21: // Path Follow: figure-eight travel that banks into its turns
      return (
        <>
          <svg viewBox="-200 -100 400 200" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
            <path
              d={Array.from({ length: 81 }, (_, k) => {
                const a = (k / 80) * Math.PI * 2;
                return `${k ? "L" : "M"}${Math.sin(a - Math.PI / 2) * 150} ${Math.sin(a * 2) * 65}`;
              }).join("")}
              fill="none"
              stroke={R.line}
              strokeWidth="1.5"
              strokeDasharray="3 6"
            />
          </svg>
          <div style={{ ...base, transform: `translate(${Math.sin(t - Math.PI / 2) * 150}px, ${Math.sin(t * 2) * 65}px) rotate(${Math.cos(t) * 25}deg) scale(.5)` }}>
            {item}
          </div>
        </>
      );
    case 22: // Grid Ripple: a ring of scale passes through a grid of copies
    case 24: // Trail Echo: fading echoes follow the lead copy
      return copies(7, (j) => ({
        transform: `translate(${Math.sin(t - j * 0.15) * 145}px, ${Math.cos(t - j * 0.15) * 45}px) scale(${0.6 - j * 0.02})`,
        opacity: j === 0 ? 1 : ((7 - j) / 7) * 0.6,
        filter: j ? `blur(${j * 0.6}px)` : undefined,
        zIndex: 7 - j,
      }));
    case 26: // Perspective Tunnel (legacy, not in gallery)
      return copies(8, (j) => ({
        transform: `perspective(500px) translateZ(${((j * 100 + p * 240) % 800) - 650}px) rotate(${j * 8}deg)`,
        opacity: 1 - j * 0.08,
        border: `5px solid ${j % 2 ? R.accent : R.secondary}`,
      }));
    case 27:
      return <PeelingPage progress={p} paper={R.surface} shadow={R.shadow}>{item}</PeelingPage>;
    case 28: // Split Slide: halves slide in from opposite sides
      return copies(2, (j) => ({
        clipPath: `inset(${j * 50}% 0 ${(1 - j) * 50}% 0)`,
        transform: `translateX(${(1 - ease.outExpo(p)) * (j ? 520 : -520)}px)`,
      }));
    case 29: // Concentric Zoom (legacy, not in gallery)
      return copies(6, (j) => ({
        transform: `scale(${0.2 + j * 0.2 + p * 0.15}) rotate(${p * 20}deg)`,
        border: `3px solid ${j % 2 ? R.ink : R.secondary}`,
        borderRadius: "50%",
        opacity: 1 - j * 0.12,
      }));
    case 30: // Wireframe Reveal (legacy, not in gallery)
      return (
        <>
          {item}
          <div
            style={{
              ...base,
              background: `repeating-linear-gradient(0deg,transparent 0 14px,${R.accent} 15px 16px),repeating-linear-gradient(90deg,${R.surface} 0 14px,${R.accent} 15px 16px)`,
              clipPath: `inset(0 0 0 ${q * 100}%)`,
              border: `2px solid ${R.ink}`,
            }}
          />
        </>
      );
    default:
      return <>{item}</>;
  }
}

/** Deterministic progress-based primitives; any React content can replace the preview shape. */
function MotionEffect(props: MotionProps) {
  const fx = useEffectProps(props);
  return <EffectRoot fx={fx}>{renderMotion(props.index, fx, props.children)}</EffectRoot>;
}

type ContentMotion = Omit<MotionProps, "index">;
const PixelCascade = (props: ContentMotion) => <MotionEffect {...props} index={10} />;
const CardCarousel = (props: ContentMotion) => <MotionEffect {...props} index={11} />;
const BorderRunner = (props: ContentMotion) => <MotionEffect {...props} index={12} />;
const CameraPush = (props: ContentMotion) => <MotionEffect {...props} index={13} />;
const ParallaxStack = (props: ContentMotion) => <MotionEffect {...props} index={14} />;
const FanSpread = (props: ContentMotion) => <MotionEffect {...props} index={15} />;
const Accordion = (props: ContentMotion) => <MotionEffect {...props} index={16} />;
const CheckerFold = (props: ContentMotion) => <MotionEffect {...props} index={19} />;
const PathFollow = (props: ContentMotion) => <MotionEffect {...props} index={21} />;
const GridRipple = (props: ContentMotion) => <MotionEffect {...props} index={22} />;
const TrailEcho = (props: ContentMotion) => <MotionEffect {...props} index={24} />;
const SplitSlide = (props: ContentMotion) => <MotionEffect {...props} index={28} />;

/* ================================================================ text */

type TextMotionProps = Omit<EffectBaseProps, "progress"> & {
  index: number;
  progress: number;
  text: string;
  /** Override the effect's highlight/stroke colour. Defaults to the accent role. */
  color?: string;
};

function renderText(i: number, fx: ResolvedEffect, name: string, colorIn?: string): React.ReactNode {
  const p = fx.t;
  const R = fx.roles;
  const color = colorIn ?? R.accent;
  const chars = Array.from(name);
  const n = chars.length;
  const each = (style: (j: number, k: number) => React.CSSProperties, spread = 0.55, wrap?: React.CSSProperties) =>
    chars.map((c, j) => {
      const k = stagger(p, j, n, spread);
      const span = (
        <span key={j} style={{ display: "inline-block", whiteSpace: "pre", ...style(j, k) }}>
          {c}
        </span>
      );
      return wrap ? (
        <span key={j} style={{ display: "inline-block", ...wrap }}>
          {span}
        </span>
      ) : (
        span
      );
    });

  switch (i) {
    case 0: // Masked Rise
      return each(
        (_, k) => {
          const e = ease.outExpo(k);
          return { transform: `translateY(${(1 - e) * 110}%) skewY(${(1 - e) * 8}deg)`, opacity: k > 0 ? 1 : 0 };
        },
        0.5,
        { overflow: "hidden", verticalAlign: "top", padding: "0.06em 0 0.12em", margin: "-0.06em 0 -0.12em" },
      );
    case 1: // Spring Pop
      return each((_, k) => {
        const s = spring01(k, springs.bouncy);
        return {
          transform: `translateY(${(1 - s) * 0.35}em) scale(${0.35 + 0.65 * s})`,
          opacity: clamp01(k * 6),
          transformOrigin: "50% 80%",
        };
      }, 0.5);
    case 2: {
      // Typewriter
      const shown = Math.floor(clamp01(p) * n);
      const blink = p >= 1 || Math.floor(p * 18) % 2 === 0;
      return (
        <span style={{ whiteSpace: "pre" }}>
          {chars.slice(0, shown).join("")}
          <span
            style={{
              display: "inline-block",
              width: "0.08em",
              height: "0.95em",
              marginLeft: "0.04em",
              verticalAlign: "-0.1em",
              background: color,
              opacity: blink ? 1 : 0,
            }}
          />
        </span>
      );
    }
    case 3: // Character Flip
      return each((_, k) => {
        const s = spring01(k, springs.soft);
        return {
          transform: `perspective(400px) rotateX(${(1 - s) * -100}deg)`,
          transformOrigin: "50% 100%",
          opacity: clamp01(k * 4),
          filter: s < 0.9 ? `blur(${(1 - s) * 3}px)` : undefined,
          color: mix(R.ink, color, (1 - s) * 0.8),
        };
      }, 0.5);
    case 4: // Elastic Baseline
      return each((j) => ({
        transform: `translateY(${Math.sin((p * 3 - j * 0.18) * Math.PI) * 0.45 * (1 - ease.outCubic(p))}em)`,
        opacity: clamp01(p * 8 - j * 0.15),
      }));
    case 5: {
      // Word Slide
      const words = name.split(/(\s+)/);
      const wn = words.filter((w) => w.trim()).length;
      let wi = -1;
      return words.map((w, j) => {
        if (!w.trim()) return <span key={j} style={{ whiteSpace: "pre" }}>{w}</span>;
        wi++;
        const k = ease.outExpo(stagger(p, wi, wn, 0.45));
        return (
          <span key={j} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top" }}>
            <span
              style={{
                display: "inline-block",
                transform: `translateX(${(1 - k) * 105}%)`,
                opacity: k,
                filter: k < 0.95 ? `blur(${(1 - k) * 4}px)` : undefined,
              }}
            >
              {w}
            </span>
          </span>
        );
      });
    }
    case 6: // Text Unfold
      return each((_, k) => ({
        transform: `scaleY(${Math.max(0.001, ease.outBack(k, 1.2))})`,
        transformOrigin: "50% 100%",
        opacity: clamp01(k * 5),
      }));
    case 7: {
      // Selection Highlight
      const k = ease.inOutCubic(p);
      return (
        <span style={{ position: "relative", display: "inline-block", whiteSpace: "pre" }}>
          <span
            style={{
              position: "absolute",
              left: "-0.08em",
              right: "-0.08em",
              top: "0.08em",
              bottom: "0.02em",
              borderRadius: "0.12em",
              background: colorIn ?? R.tertiary,
              transform: `scaleX(${k})`,
              transformOrigin: "left",
            }}
          />
          <span style={{ position: "relative" }}>{name}</span>
          {k > 0 && k < 1 && (
            <span
              style={{
                position: "absolute",
                top: "0.02em",
                bottom: "-0.04em",
                width: "0.05em",
                left: `calc(${k * 100}% - 0.025em)`,
                background: R.ink,
              }}
            />
          )}
        </span>
      );
    }
    case 8: {
      // Outline Fill
      const draw = ease.inOutCubic(phase(p, 0, 0.45));
      const fillK = ease.inOutCubic(phase(p, 0.35, 1));
      return (
        <span
          style={{
            position: "relative",
            display: "inline-block",
            whiteSpace: "pre",
            color: "transparent",
            WebkitTextStroke: `0.022em ${color}`,
            opacity: 0.25 + 0.75 * draw,
          }}
        >
          {name}
          <span
            style={{
              position: "absolute",
              inset: 0,
              color,
              WebkitTextStroke: "0",
              clipPath: `inset(0 ${(1 - fillK) * 100}% 0 0)`,
            }}
          >
            {name}
          </span>
        </span>
      );
    }
    case 9: // Character Scatter
      return each((j, k) => {
        const e = ease.outQuart(k);
        return {
          transform: `translate(${Math.sin(j * 8) * (1 - e) * 180}px, ${Math.cos(j * 4) * (1 - e) * 130}px) rotate(${(1 - e) * (j % 2 ? 140 : -140)}deg) scale(${0.6 + 0.4 * e})`,
          opacity: e,
          filter: e < 0.9 ? `blur(${(1 - e) * 5}px)` : undefined,
        };
      }, 0.4);
    default:
      return name;
  }
}

/** All ten text effects; `index` selects one (0–9). Text inherits font size from its parent. */
function TextMotion(props: TextMotionProps) {
  const fx = useEffectProps(props);
  return (
    <EffectRoot fx={fx} inline>
      {renderText(props.index, fx, props.text, props.color)}
    </EffectRoot>
  );
}

type TextEffectProps = Omit<TextMotionProps, "index">;
const MaskedRise = (props: TextEffectProps) => <TextMotion {...props} index={0} />;
const SpringPop = (props: TextEffectProps) => <TextMotion {...props} index={1} />;
const Typewriter = (props: TextEffectProps) => <TextMotion {...props} index={2} />;
const CharacterFlip = (props: TextEffectProps) => <TextMotion {...props} index={3} />;
const ElasticBaseline = (props: TextEffectProps) => <TextMotion {...props} index={4} />;
const WordSlide = (props: TextEffectProps) => <TextMotion {...props} index={5} />;
const TextUnfold = (props: TextEffectProps) => <TextMotion {...props} index={6} />;
const SelectionHighlight = (props: TextEffectProps) => <TextMotion {...props} index={7} />;
const OutlineFill = (props: TextEffectProps) => <TextMotion {...props} index={8} />;
const CharacterScatter = (props: TextEffectProps) => <TextMotion {...props} index={9} />;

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

type ParallaxStackElementProps = {
  cardTitle?: string;
  cardKicker?: string;
  children?: React.ReactNode;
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

export const ParallaxStackElement: React.FC<ParallaxStackElementProps> = ({
  cardTitle = "Motion",
  cardKicker = "Motion",
  children,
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
  const stageBox = (
    <div style={{ position: "relative", width: 440, height: 250 }}>
      <ParallaxStack
        progress={progress}
          theme={theme}
          palette={palette}
          accent={accent || undefined}
          fontFamily={fontFamily}
          background="none"
          grid={false}
          grain={0}
          scale={scale}
          speed={speed}
          delay={delay}
      >
        {children ?? <DemoCard roles={roles} title={cardTitle} kicker={cardKicker} w={260} h={150} glyph={14} />}
      </ParallaxStack>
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
  );
};
