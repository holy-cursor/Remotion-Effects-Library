<a href="https://effects.davidade.xyz"><img src="gallery/public/og-image.jpg" alt="Remotion Effects Library: production-ready motion effects for Remotion." width="100%" /></a>

# Remotion Effects Library

117 reusable motion effects for [Remotion](https://www.remotion.dev/) video, as React components you copy into your project. Each one is driven by a single `progress` value from 0 to 1 and shares one theme API.

**[Explore every effect in the live gallery →](https://effects.davidade.xyz)**

```bash
npx skills add holy-cursor/Remotion-Effects-Library
```

## What's inside

| Category | Effects |
| --- | --- |
| [Typography](https://effects.davidade.xyz/category/text) | 24 |
| [Transitions](https://effects.davidade.xyz/category/transitions) | 21 |
| [Light & Texture](https://effects.davidade.xyz/category/texture) | 15 |
| [UI Animation](https://effects.davidade.xyz/category/ui) | 13 |
| [Reveals & Masks](https://effects.davidade.xyz/category/reveals) | 11 |
| [Depth & Camera](https://effects.davidade.xyz/category/depth) | 11 |
| [Paths & Particles](https://effects.davidade.xyz/category/paths) | 11 |
| [Numbers & Progress](https://effects.davidade.xyz/category/numbers) | 5 |
| [Data & Charts](https://effects.davidade.xyz/category/data) | 4 |
| [Primitives](https://effects.davidade.xyz/category/primitives) | 2 |

- **For people:** every effect has a live player, a customize panel (theme, palette, accent, font, timing, grain), style presets, copyable usage code and a typed props table.
- **For agents:** [`SKILL.md`](SKILL.md) teaches a video agent how to pick, install, time and theme effects. [`llms-components.txt`](llms-components.txt) and [`components.json`](components.json) describe every effect and its props.
- **MCP server:** coding assistants can search the library at `https://effects.davidade.xyz/mcp`. In Claude Code: `claude mcp add --transport http remotion-effects https://effects.davidade.xyz/mcp`.

## Install

For coding agents that support skills, install it with the [Skills CLI](https://www.skills.sh/docs):

```bash
npx skills add holy-cursor/Remotion-Effects-Library
```

Choose the agent and scope when prompted. This needs Node.js and npx. The installed skill is called **`remotion-effects-library`**: in Claude Code it lands in `.claude/skills/remotion-effects-library/`.

The skill teaches the agent to copy the effect files into your project. To do that yourself, follow [Use in an existing Remotion project](#use-in-an-existing-remotion-project).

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

## Shared props and tokens

Every effect except the primitives (Extrude, SolidExtrude, SurfaceExtrude, ShapeTransform, MoltenMetal) also takes the same shared props: `theme` (light or dark), `palette`, `accent`, `fontFamily`, `background`, `scale`, `speed`, `delay`, `grain`, `grid` and `tokens`. Colours come from roles in `core/tokens.ts`. The default palette is Saint Orange. Effects stay transparent unless you pass `background="canvas"`.

```tsx
<EffectTheme palette="graphite" theme="dark">
  <Iris progress={progress} background="canvas" grid grain={0.2}>…</Iris>
</EffectTheme>
```

`meta/effects.ts` describes every effect (category, props schema, presets). The gallery and the agent manifest are both built from it.

### Notes on specific effects

- **ShapeTransform** keeps its starting center fixed. Set `stationary={false}` to animate between different centers.
- **CornerPeel** folds the whole scene from the bottom-right corner. Set `width` and `height` to the scene's dimensions.
- **FormSendFlight** takes `recipient`, `message`, `sendLabel` and `sentLabel`.
- Default numbers in the data effects are synthetic demo data. Pass your own.

More on inputs, variants and the effects with optional dependencies: [ADVANCED.md](ADVANCED.md).

## On a team, or across several machines

A setup that works on one machine usually breaks on the second one for a boring reason: a different version of something, found weeks later in a finished video. Four things keep it from drifting.

**Pin what renders.** The effects are copied into your project rather than installed, which is deliberate: the copy is reviewed, committed and diffable, so an effect cannot change under a video you already shipped. Pin `remotion`, pin Node, pin `@remotion/motion-blur` to your remotion version, and commit the font packages. A minor bump in a motion dependency is not maintenance, it is an edit to every video the project produces.

**Commit the agent's instructions, not each person's copy.** `SKILL.md`, `llms-components.txt` and `components.json` are plain files in the repository. Install the skill the same way on every machine and every agent behaves the same way. The moment one person edits their local copy to work around a problem, the setup has forked silently. Fix it in the repo and pull it everywhere.

**Let the catalogue be fetched, not remembered.** Agents should look effects up rather than hold a stale list. The MCP server at `https://effects.davidade.xyz/mcp` (streamable HTTP, no auth) serves the same search, props, presets, usage code and source to every machine and every person, so three people read one catalogue and nobody syncs anything:

```bash
claude mcp add --transport http remotion-effects https://effects.davidade.xyz/mcp
```

**Keep timing as a parameter.** Every effect is a function of `progress` from 0 to 1, not of frame numbers, so retiming a sequence is a number change rather than a rewrite. That is what makes a shared template safe for someone else to adjust: the pacing can move without the motion being rebuilt.

What does not move to a second machine is the review. Once versions are pinned and the catalogue is shared, the remaining job is somebody judging pacing and whether the thing is any good, which is the part worth a person's time.

## Repository layout

| Path | What it is |
| --- | --- |
| `*.tsx`, `*.ts` | The effects and `index.ts`. Copy these into your project. |
| `core/` | Design tokens, `EffectTheme`, shared props and easing. |
| `meta/` | One description per effect: category, props schema and presets. Drives the gallery and the manifests. |
| `dither/` | Shader and dither helpers used by DitherAurora and DitherGlobe. Copy it with the effects. |
| `gallery/` | The gallery web app (Vite and React, with `@remotion/player`). |
| `SKILL.md` | Agent skill instructions. |

To run or deploy the gallery yourself, see [gallery/README.md](gallery/README.md).

## Author

Made by [David Adeyemi](https://www.davidade.xyz/), known online as Saint. How I use it: [What a forward deployed editor actually does](https://www.davidade.xyz/what-is-a-forward-deployed-editor), [Hiring a motion designer who writes the code](https://www.davidade.xyz/hire-a-motion-designer-who-codes) and [Keep the decisions, not the keystrokes](https://www.davidade.xyz/keep-creative-control-when-ai-edits). More in [Notes from the rabbit hole](https://www.davidade.xyz/notes).

## License

[MIT](LICENSE) for the effect code, `core/`, `meta/` and the gallery. `dither/` is adapted from [dithercn](https://github.com/opencoredev/dithercn) and keeps its own MIT license in [`dither/LICENSE`](dither/LICENSE). Example artwork, logos and brand marks supplied by a user keep their own rights. Third-party dependencies keep their own licenses.
