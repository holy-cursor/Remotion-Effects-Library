import type React from "react";
import { createElementPayload, type StudioElementPayload } from "@remotion/studio-protocol";
import { ELEMENT_DEFS, type ElementDef } from "./catalog";

export { ELEMENT_DEFS, ELEMENT_BY_SLUG, CATEGORY_LABELS, type ElementDef, type ElementControl } from "./catalog";

/** Vite lazy globs: each Element source is fetched only when a preview/page needs it. */
const componentModules = import.meta.glob("./sources/*.element.tsx") as Record<
  string,
  () => Promise<Record<string, unknown>>
>;
const sourceModules = import.meta.glob("./sources/*.element.tsx", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>;

const componentCache = new Map<string, React.ComponentType<Record<string, unknown>>>();
const sourceCache = new Map<string, string>();

/** `<PascalCase>Element`, e.g. "candle-geometry" -> "CandleGeometryElement". */
export function elementComponentName(slug: string): string {
  return (
    slug
      .split("-")
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join("") + "Element"
  );
}

const moduleKey = (def: ElementDef) => `./sources/${def.sourceFile}`;

export async function loadElementComponent(def: ElementDef): Promise<React.ComponentType<Record<string, unknown>>> {
  const cached = componentCache.get(def.slug);
  if (cached) return cached;
  const loader = componentModules[moduleKey(def)];
  if (!loader) throw new Error(`No Element component registered for "${def.slug}"`);
  const mod = await loader();
  const Component = mod[elementComponentName(def.slug)] as
    | React.ComponentType<Record<string, unknown>>
    | undefined;
  if (!Component) throw new Error(`Element "${def.slug}" does not export ${elementComponentName(def.slug)}`);
  componentCache.set(def.slug, Component);
  return Component;
}

export async function loadElementSource(def: ElementDef): Promise<string> {
  const cached = sourceCache.get(def.slug);
  if (cached !== undefined) return cached;
  const loader = sourceModules[moduleKey(def)];
  if (!loader) throw new Error(`No Element source registered for "${def.slug}"`);
  const source = await loader();
  sourceCache.set(def.slug, source);
  return source;
}

export function getCachedElementSource(slug: string): string | undefined {
  return sourceCache.get(slug);
}

/** Build the Remotion Studio Element payload synchronously once `sourceCode` is known. */
export function buildElementPayload(
  def: ElementDef,
  sourceCode: string,
  overrides: { initialProps?: Record<string, unknown> } = {},
): StudioElementPayload {
  return createElementPayload({
    displayName: def.displayName,
    slug: def.slug,
    sourceCode,
    dependencies: def.dependencies,
    dimensions: def.dimensions,
    durationInFrames: def.durationInFrames,
    initialProps: (overrides.initialProps ?? def.initialProps) as never,
    installationMode: "wrapped",
  });
}

/** Convenience wrapper: loads and caches the raw source, then builds the payload. */
export async function buildElementPayloadAsync(
  def: ElementDef,
  overrides: { sourceCode?: string; initialProps?: Record<string, unknown> } = {},
): Promise<StudioElementPayload> {
  const sourceCode = overrides.sourceCode ?? (await loadElementSource(def));
  return buildElementPayload(def, sourceCode, { initialProps: overrides.initialProps });
}

export const ELEMENT_DEFS_LIST = ELEMENT_DEFS;
