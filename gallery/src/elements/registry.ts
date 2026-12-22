import type React from "react";
import { createElementPayload, type StudioElementPayload } from "@remotion/studio-protocol";
import { ELEMENT_DEFS, type ElementDef } from "./catalog";
import { ScrambleElement } from "./sources/scramble.element";
import { RollCounterElement } from "./sources/roll-counter.element";
import { CompressionRingElement } from "./sources/compression-ring.element";
import { TextLightSweepElement } from "./sources/text-light-sweep.element";
import { MoltenMetalElement } from "./sources/molten-metal.element";
import { LogoLandingElement } from "./sources/logo-landing.element";
import scrambleSource from "./sources/scramble.element.tsx?raw";
import rollCounterSource from "./sources/roll-counter.element.tsx?raw";
import compressionRingSource from "./sources/compression-ring.element.tsx?raw";
import textLightSweepSource from "./sources/text-light-sweep.element.tsx?raw";
import moltenMetalSource from "./sources/molten-metal.element.tsx?raw";
import logoLandingSource from "./sources/logo-landing.element.tsx?raw";

export { ELEMENT_DEFS, ELEMENT_BY_SLUG, CATEGORY_LABELS, type ElementDef, type ElementControl } from "./catalog";

/** Live React components for the <Player>/<Thumbnail> previews. Same files as the payload source. */
export const ELEMENT_COMPONENTS: Record<string, React.ComponentType<Record<string, unknown>>> = {
  scramble: ScrambleElement,
  "roll-counter": RollCounterElement,
  "compression-ring": CompressionRingElement,
  "text-light-sweep": TextLightSweepElement,
  "molten-metal": MoltenMetalElement,
  "logo-landing": LogoLandingElement,
};

/** Raw `.element.tsx` source code, read through Vite `?raw`. */
export const ELEMENT_SOURCES: Record<string, string> = {
  scramble: scrambleSource,
  "roll-counter": rollCounterSource,
  "compression-ring": compressionRingSource,
  "text-light-sweep": textLightSweepSource,
  "molten-metal": moltenMetalSource,
  "logo-landing": logoLandingSource,
};

export function elementSource(def: ElementDef): string {
  const src = ELEMENT_SOURCES[def.slug];
  if (typeof src !== "string") throw new Error(`No source registered for Element "${def.slug}"`);
  return src;
}

/** Build the Remotion Studio Element payload with optional source / initialProps overrides. */
export function buildElementPayload(
  def: ElementDef,
  overrides: { sourceCode?: string; initialProps?: Record<string, unknown> } = {},
): StudioElementPayload {
  return createElementPayload({
    displayName: def.displayName,
    slug: def.slug,
    sourceCode: overrides.sourceCode ?? elementSource(def),
    dependencies: def.dependencies,
    dimensions: def.dimensions,
    durationInFrames: def.durationInFrames,
    initialProps: (overrides.initialProps ?? def.initialProps) as never,
    installationMode: "wrapped",
  });
}

export const ELEMENT_DEFS_LIST = ELEMENT_DEFS;
