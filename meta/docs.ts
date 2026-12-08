// Remotion Effects Library by Saint (David Adeyemi) · https://effects.davidade.xyz · MIT License
import { CATEGORIES, EFFECTS, SHARED_PROPS } from "./effects";
import type { EffectMeta, PropSpec } from "./schema";
import { PALETTES, STYLE_PRESETS } from "../core/tokens";

const fmt = (v: unknown) => (v === undefined ? "—" : typeof v === "string" ? JSON.stringify(v) : JSON.stringify(v));
const cell = (s: string) => s.replace(/\|/g, "\\|");
const row = (k: string, s: PropSpec) =>
  `| \`${k}\`${s.required ? " (required)" : ""} | \`${cell(s.type)}\` | ${cell(fmt(s.default))} | ${cell(s.description)} |`;

/** One effect as markdown (used by "Copy page" and the agent manifest). */
export function effectMarkdown(m: EffectMeta): string {
  const cat = CATEGORIES.find((c) => c.id === m.category)?.name ?? m.category;
  const lines = [
    `## ${m.name} (\`${m.exportName}\`)`,
    "",
    `${m.description}`,
    "",
    `- Category: ${cat}. Kind: ${m.kind}. Source: \`${m.file}\`.`,
    `- Import: \`import {${m.exportName}} from "./effects${m.file === 'CompleteOptional.tsx' ? '/optional' : ''}";\``,
    m.requires?.length ? `- Requires: ${m.requires.join(", ")}` : "",
    m.sharedProps ? "- Accepts the shared props (progress, theme, palette, accent, fontFamily, background, scale, speed, delay, grain, grid, tokens)." : "- Primitive: does not take the shared props.",
    ...(m.notes ?? []).map((n) => `- ${n}`),
    "",
    "| Prop | Type | Default | Description |",
    "| --- | --- | --- | --- |",
    ...Object.entries(m.props).map(([k, s]) => row(k, s)),
    "",
  ];
  if (m.presets?.length) {
    lines.push("Presets:", ...m.presets.map((p) => `- ${p.name}: ${p.description} \`${JSON.stringify(p.values)}\``), "");
  }
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}

/** Whole-library manifest in the style of an llms.txt. */
export function libraryManifest(): string {
  const head = [
    "# Remotion Effects Library: progress-driven effects for Remotion video",
    "",
    "> Source: https://github.com/holy-cursor/Remotion-Effects-Library. Copy the library files (not gallery/) into a Remotion 4 project as a local folder, src/effects/, and import from \"./effects\". It is not an npm package. Agents: see SKILL.md.",
    "> License: MIT (see LICENSE). Example artwork and brand marks keep their own rights.",
    "",
    "## Install",
    "- Agents that support skills: `npx skills add holy-cursor/Remotion-Effects-Library`. The installed skill is called `remotion-effects-library` (in Claude Code: `.claude/skills/remotion-effects-library/`). Versions installed before 3 December 2026 were called `motion-effects`.",
    "- Then copy the effect files into the project as a local folder: the root `*.ts` and `*.tsx` files plus the `core/`, `meta/` and `dither/` folders into `src/effects/`. Don't copy `gallery/`.",
    "- Install `ogl`, `three` and `@remotion/motion-blur` (same version as your `remotion`), and `@types/three` as a dev dependency. Install all of them even if you don't use those effects: TypeScript checks every copied file.",
    "- Install the theme fonts: `@fontsource-variable/inter-tight`, `@fontsource-variable/space-grotesk`, `@fontsource-variable/fraunces`, `@fontsource-variable/jetbrains-mono`, `@fontsource/instrument-serif`.",
    "- Import them once at the top of `src/Root.tsx`: `import \"@fontsource-variable/inter-tight\";`, `import \"@fontsource-variable/space-grotesk\";`, `import \"@fontsource-variable/fraunces\";`, `import \"@fontsource-variable/jetbrains-mono\";`, `import \"@fontsource/instrument-serif/400.css\";`, `import \"@fontsource/instrument-serif/400-italic.css\";`. Without them nothing errors, but text falls back to a system font.",
    "- Text uses the project's own font unless you choose one: pass `fontFamily` (`sans`, `grotesk`, `serif`, `display`, `mono`) on an effect or on `<EffectTheme>`.",
    "",
    "## How to use",
    "- Every effect is a pure function of `progress` (0..1). Compute it from `useCurrentFrame()` with `interpolate(..., {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})`.",
    "- Wrapper effects animate their `children`. Text effects take `text` and inherit font size. Scene effects fill their parent box; give the parent explicit width and height.",
    "- Shared props: " + Object.keys(SHARED_PROPS).join(", ") + ".",
    "- Defaults are transparent (`background=\"none\"`). Pass `background=\"canvas\"` for a themed stage with optional `grid` and `grain`.",
    "- Wrap a subtree in `<EffectTheme palette=… theme=… accent=…>` to set defaults for every effect below it.",
    "",
    "## Palettes",
    ...Object.values(PALETTES).map((p) => `- \`${p.id}\` ${p.name}: ${p.description}`),
    "",
    "## Style presets",
    ...STYLE_PRESETS.map((p) => `- \`${p.id}\` ${p.name}: ${p.description} (palette ${p.palette}, ${p.theme}, font ${p.fontFamily}, grain ${p.grain}, speed ${p.speed})`),
    "",
    "## Shared props",
    "| Prop | Type | Default | Description |",
    "| --- | --- | --- | --- |",
    ...Object.entries(SHARED_PROPS).map(([k, s]) => row(k, s)),
    "",
    "## Effects",
    "",
  ];
  return [...head, ...EFFECTS.map(effectMarkdown)].join("\n");
}

/** JSON manifest (props schema, presets) for tools. */
export function libraryJson() {
  return {
    name: "remotion-effects-library",
    status: "preview",
    sharedProps: SHARED_PROPS,
    categories: CATEGORIES,
    palettes: PALETTES,
    stylePresets: STYLE_PRESETS,
    effects: EFFECTS,
  };
}
