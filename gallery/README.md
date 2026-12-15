# Gallery

The web app behind [effects.davidade.xyz](https://effects.davidade.xyz), built with Vite, React and `@remotion/player`.

## Run the gallery locally

```sh
cd gallery
npm install
npm run dev        # http://127.0.0.1:4198/
npm run build      # writes the manifests, then builds a static site into gallery/dist
npm run typecheck  # strict TypeScript check
npm run check      # renders every effect in light and dark; needs the gallery running
```

On Windows you can double-click `gallery.cmd` in the repository root instead.

Shortcuts: `Ctrl K` or `/` to search, `j` and `k` for the next and previous effect, `Space` to play or pause, `,` and `.` to step frames, `t` for light or dark.

## Deploy on Vercel

Import this repository in Vercel and set the **Root Directory** to `gallery`. `gallery/vercel.json` sets everything else:

- install: `npm ci`
- build: `npm run build` (Vite, then `scripts/prerender.ts`)
- output: `dist`, served with `cleanUrls`

Every page has a real URL: `/effects`, `/effects/<slug>` and `/category/<id>`. After the Vite build, `scripts/prerender.ts` writes one HTML file per page with the effect's name, description, usage code, props, notes and presets already in the HTML, so crawlers and agents that don't run JavaScript can read it. The app then takes over as usual. The same step writes `sitemap.xml` and `llms.txt`; `robots.txt` is in `gallery/public`. Old `#/effects/<slug>?s=…` share links still work: the app rewrites them to the path form on load.
