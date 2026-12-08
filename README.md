# Remotion Effects Library

117 progress-driven effects for [Remotion](https://www.remotion.dev/) video. It is also an agent skill and comes with a live gallery.

The remaining source inventory has been implemented: **80 additions cover 85 source entries**. See [COMPLETION.md](COMPLETION.md) for the new modular APIs, variants and optional dependencies. Previously rejected effects remain excluded.

- **For people:** the gallery gives every effect a live player with a scrubber, a customize panel (theme, palette, accent, font, timing, grain), style presets, copyable usage code and a typed props table.
- **For agents:** [`SKILL.md`](SKILL.md) teaches a video agent how to pick, install, time and theme effects. [`llms-components.txt`](llms-components.txt) and [`components.json`](components.json) describe every effect and its props. The deployed gallery also serves both files at `/llms-components.txt` and `/components.json`, and runs an MCP server at `https://effects.davidade.xyz/mcp` that coding assistants can connect to (in Claude Code: `claude mcp add --transport http remotion-effects https://effects.davidade.xyz/mcp`).

## Install

For coding agents that support skills, install it with the [Skills CLI](https://www.skills.sh/docs):

```bash
npx skills add holy-cursor/Remotion-Effects-Library
```

Choose the agent and scope when prompted. This needs Node.js and npx. The installed skill is called **`remotion-effects-library`**: in Claude Code it lands in `.claude/skills/remotion-effects-library/`. Versions installed before 3 December 2026 were called `motion-effects`; remove that folder and install again.

The skill teaches the agent to copy the effect files into your project. To do that yourself, follow [Use in an existing Remotion project](#use-in-an-existing-remotion-project).

## Repository layout

| Path | What it is |
| --- | --- |
| `*.tsx`, `*.ts` | The effects and `index.ts`. Copy these into your project. |
| `core/` | Design tokens, `EffectTheme`, shared props and easing. |
| `meta/` | One description per effect: category, props schema and presets. Drives the gallery and the manifests. |
| `dither/` | Shader and dither helpers used by DitherAurora and DitherGlobe. Copy it with the effects. |
| `gallery/` | The gallery web app (Vite and React, with `@remotion/player`). |
| `SKILL.md` | Agent skill instructions. |
| `vercel.json` | Vercel build settings for the gallery. |

## Run the gallery

```sh
cd gallery
npm install
npm run dev      # http://127.0.0.1:4198/
npm run build    # writes the manifests, then builds a static site into gallery/dist
```

On Windows you can double-click `gallery.cmd` instead.

## Deploy on Vercel

Import this repository in Vercel and set the **Root Directory** to `gallery`. `gallery/vercel.json` sets everything else:

- install: `npm ci`
- build: `npm run build` (Vite, then `scripts/prerender.ts`)
- output: `dist`, served with `cleanUrls`

Every page has a real URL: `/effects`, `/effects/<slug>` and `/category/<id>`. After the Vite build, `scripts/prerender.ts` writes one HTML file per page with the effect's name, description, usage code, props, notes and presets already in the HTML, so crawlers and agents that don't run JavaScript can read it. The app then takes over as usual. The same step writes `sitemap.xml` and `llms.txt`; `robots.txt` is in `gallery/public`. Old `#/effects/<slug>?s=…` share links still work: the app rewrites them to the path form on load.

## License

[MIT](LICENSE) for the effect code, `core/`, `meta/` and the gallery. `dither/` is adapted from [dithercn](https://github.com/opencoredev/dithercn) and keeps its own MIT license in [`dither/LICENSE`](dither/LICENSE). Example artwork, logos and brand marks supplied by a user keep their own rights. Third-party dependencies keep their own licenses.

---
## Use in an existing Remotion project

```bash
# 1. Copy the library into src/effects/ (a local folder, not an npm package)
git clone --depth 1 https://github.com/holy-cursor/Remotion-Effects-Library
mkdir -p src/effects
cp Remotion-Effects-Library/*.ts Remotion-Effects-Library/*.tsx src/effects/
cp -r Remotion-Effects-Library/core Remotion-Effects-Library/meta Remotion-Effects-Library/dither src/effects/

# 2. Packages some effects import. Install all of them: TypeScript checks every copied file,
#    including effects you never use. Match @remotion/motion-blur to your remotion version.
npm i ogl three @remotion/motion-blur@4.0.534
npm i -D @types/three

# 3. The fonts the themes use
npm i @fontsource-variable/inter-tight @fontsource-variable/space-grotesk @fontsource-variable/fraunces @fontsource-variable/jetbrains-mono @fontsource/instrument-serif
```

Then load the fonts once, at the top of `src/Root.tsx` (or your entry file). Without these imports nothing errors, but text silently falls back to a system font:

```tsx
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
```

Text uses your project's own font unless you choose one. Pass `fontFamily` (`"sans"`, `"grotesk"`, `"serif"`, `"display"` or `"mono"`) on an effect or on `<EffectTheme>` to use the library's fonts. Without the font imports above, those names fall back to system fonts with no error.

Use your project's own `react` and `remotion`. Don't copy `gallery/`: it has its own `node_modules`, and copying it would add a second copy of React.

Then import from the local folder:

```tsx
import {useCurrentFrame} from 'remotion';
import {PixelCascade, CharacterFlip} from './effects'; // the folder you copied, not an npm package

export function Scene() {
  const frame = useCurrentFrame();
  const progress = Math.max(0, Math.min(1, (frame - 12) / 48));
  return <>
    <div style={{position: 'relative', width: 600, height: 300}}>
      <PixelCascade progress={progress}>
        <div style={{width: 300, height: 180, background: '#FB7501'}} />
      </PixelCascade>
    </div>
    <div style={{fontSize: 72, color: '#FB4001'}}>
      <CharacterFlip progress={progress} text="Your title" fontFamily="display" />
    </div>
  </>;
}
```

Most effects accept normalized `progress` from 0 to 1. Text effects accept `text`; content effects accept `children`. Containers must have explicit dimensions. MoltenMetal uses Remotion frame context and WebGL.

## Shared props and tokens (2026-11-24)

Every effect except the primitives (Extrude, SolidExtrude, SurfaceExtrude, ShapeTransform, MoltenMetal) also takes the same shared props: `theme` (light or dark), `palette`, `accent`, `fontFamily`, `background`, `scale`, `speed`, `delay`, `grain`, `grid` and `tokens`. Colours come from roles in `core/tokens.ts`. The default palette is Saint Orange, the original look. Effects stay transparent unless you pass `background="canvas"`.

```tsx
<EffectTheme palette="graphite" theme="dark">
  <Iris progress={progress} background="canvas" grid grain={0.2}>…</Iris>
</EffectTheme>
```

`meta/effects.ts` describes every effect (category, props schema, presets). The gallery and the agent manifest are both built from it. See MIGRATION.md for behaviour changes.

The active gallery contains 117 effects. The current collection is defined by meta/effects.ts.

## New inventory batch

Word Gap Insert, Glyph Selection, Proof Stack Tumble, Selection Roulette, Leaderboard Promotion, Form Send Flight, Folder Catch, Delivery Status, Candlestick HUD, Tracking Line Chart, Token Pot Fill, and Logo Landing.

All accept normalized progress and optional theme overrides. Numeric defaults are synthetic demo data.

## Revision: 2026-11-25

Removed Venetian Blinds, Document Mosaic, Particle Gather, Pendulum, Node Lockup, Weighted Toggle, Chat Send, Message Reroute and Curve Crossfade from exports and the active gallery. Legacy numeric indices keep their positions, with removed slots empty.

ShapeTransform keeps its starting center fixed by default and has no squash/stretch. Set `stationary={false}` to deliberately animate between different centers. The gallery uses a centered circle-to-rounded-rectangle morph.

CornerPeel folds the whole scene from the bottom-right corner across a diagonal crease, with a reflected paper back and fold shadow. Set `width` and `height` to the scene's dimensions. Its background peels with the content so the underlying scene is visible.

FormSendFlight now contracts the form into an envelope, closes the flap and sends that same envelope away. Configure `recipient`, `message`, `sendLabel` and `sentLabel`.


## Gallery

Double-click `gallery.cmd` (or run `npm run start` in `gallery/`). It opens http://127.0.0.1:4198/. The first run installs dependencies into `gallery/node_modules` only. That folder sits beside the effect files, not above them, so copying the library files into a project does not drag in a second React.

Each effect page has a live player with a scrubber, a customize panel (content, timing, theme, palette, accent, font, background, grain, grid, undo/redo/reset, share link), style presets, usage code, the source and a props table. Search with `Ctrl K` or `/`. Move between effects with `j` and `k`, play or pause with `Space`, step frames with `,` and `.`, and switch light/dark with `t`.

While the gallery runs, http://127.0.0.1:4198/llms-components.txt and /components.json serve the agent manifest from `meta/`. `npm run manifest` prints the same text.

Checks, run in `gallery/`: `npm run typecheck` (strict, including the legacy call shapes in `src/compat.tsx`) and `npm run check` (renders every effect at progress 0, 0.5 and 1 in light and dark and writes contact sheets; needs the gallery running).

## Author

Made by [David Adeyemi](https://www.davidade.xyz/), known online as Saint. How I use it: [What a forward deployed editor actually does](https://www.davidade.xyz/what-is-a-forward-deployed-editor), [Hiring a motion designer who writes the code](https://www.davidade.xyz/hire-a-motion-designer-who-codes) and [Keep the decisions, not the keystrokes](https://www.davidade.xyz/keep-creative-control-when-ai-edits). More in [Notes from the rabbit hole](https://www.davidade.xyz/notes).
