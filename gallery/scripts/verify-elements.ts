// Verifies all 106 Remotion Elements: payload validation, single exported component,
// size limits, dependency rules, prerendered HTML payloads, iframe-safe headers, and the
// repository guardrails (root effects and the 6 preserved Elements untouched).
// Run from gallery/:  npx tsx scripts/verify-elements.ts
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createElementPayload,
  StudioProtocolInternals,
  type StudioElementPayload,
} from "@remotion/studio-protocol";
import { EFFECTS } from "../../meta/effects";
import { ELEMENT_DEFS } from "../src/elements/catalog";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const repoRoot = path.resolve(root, "..");
const sourcesDir = path.join(root, "src/elements/sources");
const distDir = path.join(root, "dist");

let failures = 0;
const check = (ok: boolean, label: string, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
};

const PRESERVED_SLUGS = [
  "scramble",
  "roll-counter",
  "compression-ring",
  "text-light-sweep",
  "molten-metal",
  "logo-landing",
] as const;

const EXCLUDED_SLUGS = new Set([
  "accordion", "failure-route", "perspective-grid", "split-logo",
  "form-flip", "token-pot-fill", "delivery-status", "trail-echo",
  "grid-ripple", "path-follow", "checker-fold",
]);

const EXPECTED_COMPONENTS: Record<string, string> = Object.fromEntries(
  EFFECTS.map((m) => [
    m.slug,
    m.slug
      .split("-")
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join("") + "Element",
  ]),
);

const FORBIDDEN = new Set(["react", "react-dom", "remotion"]);
const EXACT_SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const MIT_LINE = "// Remotion Effects Library by Saint (David Adeyemi) · https://effects.davidade.xyz · MIT License";

console.log("== Remotion Elements verification ==\n");

// 0. Inventory: 106 Elements, matching the selected effect slugs and order.
const metaSlugs = EFFECTS.filter((m) => !EXCLUDED_SLUGS.has(m.slug)).map((m) => m.slug);
const defSlugs = ELEMENT_DEFS.map((d) => d.slug);
check(ELEMENT_DEFS.length === 106, "catalog has 106 Elements", `${ELEMENT_DEFS.length}`);
check(EFFECTS.length === 117, "meta/effects.ts has 117 effects", `${EFFECTS.length}`);
check(
  defSlugs.length === metaSlugs.length && defSlugs.every((s, i) => s === metaSlugs[i]),
  "catalog slugs match meta/effects.ts exactly (and same order)",
);
const sourceFiles = fs.readdirSync(sourcesDir).filter((f) => f.endsWith(".element.tsx"));
check(sourceFiles.length === 106, "106 .element.tsx files in sources/", `${sourceFiles.length}`);

for (const def of ELEMENT_DEFS) {
  const sourcePath = path.join(sourcesDir, def.sourceFile);
  const sourceCode = fs.readFileSync(sourcePath, "utf8");

  // 1. createElementPayload succeeds
  let payload: StudioElementPayload | null = null;
  try {
    payload = createElementPayload({
      displayName: def.displayName,
      slug: def.slug,
      sourceCode,
      dependencies: def.dependencies,
      dimensions: def.dimensions,
      durationInFrames: def.durationInFrames,
      initialProps: def.initialProps,
      installationMode: "wrapped",
    });
    check(true, `${def.slug}: createElementPayload succeeds`);
  } catch (e) {
    check(false, `${def.slug}: createElementPayload succeeds`, e instanceof Error ? e.message : String(e));
    continue;
  }

  // 2. Single exported component name
  const name = StudioProtocolInternals.getElementComponentNameFromSourceCode(sourceCode);
  check(
    name === EXPECTED_COMPONENTS[def.slug],
    `${def.slug}: single exported component`,
    `got ${JSON.stringify(name)}, expected ${JSON.stringify(EXPECTED_COMPONENTS[def.slug])}`,
  );

  // 3. Size limits
  const payloadSize = JSON.stringify(payload).length;
  check(sourceCode.length < 200000, `${def.slug}: sourceCode < 200000`, `${sourceCode.length} chars`);
  check(payloadSize <= 250000, `${def.slug}: payload <= 250000`, `${payloadSize} chars`);

  // 4. Dependency rules
  let depsOk = true;
  const depDetails: string[] = [];
  for (const d of def.dependencies) {
    if (FORBIDDEN.has(d.name)) depsOk = false;
    if (d.name.startsWith("@remotion/")) {
      if (d.version !== null) depsOk = false;
    } else if (typeof d.version !== "string" || !EXACT_SEMVER.test(d.version)) {
      depsOk = false;
    }
    depDetails.push(`${d.name}@${d.version === null ? "null" : d.version}`);
  }
  check(depsOk, `${def.slug}: dependency rules`, depDetails.join(", ") || "none");

  // 4b. Every control key exists in initialProps
  const missingControlProps = def.controls.filter((ctl) => !(ctl.key in def.initialProps)).map((ctl) => ctl.key);
  check(
    missingControlProps.length === 0,
    `${def.slug}: controls match initialProps`,
    missingControlProps.length ? `missing: ${missingControlProps.join(", ")}` : `${def.controls.length} controls`,
  );

  // 5. Prerendered HTML contains exactly one valid payload for this slug
  const htmlPath = path.join(distDir, "elements", `${def.slug}.html`);
  if (!fs.existsSync(htmlPath)) {
    check(false, `${def.slug}: dist/elements/${def.slug}.html exists`);
    continue;
  }
  const html = fs.readFileSync(htmlPath, "utf8");
  const parsed = StudioProtocolInternals.parseElementPayloadsFromHtml(html);
  check(
    parsed.payloads.length === 1 && parsed.invalidPayloadCount === 0 && parsed.payloads[0]?.element.slug === def.slug,
    `${def.slug}: prerendered HTML payload`,
    `payloads=${parsed.payloads.length} invalid=${parsed.invalidPayloadCount} slug=${parsed.payloads[0]?.element.slug ?? "none"} siteName=${parsed.siteName ?? "none"}`,
  );
  check(parsed.siteName === "Remotion Effects Library", `${def.slug}: og:site_name present`, String(parsed.siteName));
}

// 6. Index page + existing pages intact
const indexHtml = path.join(distDir, "elements.html");
check(fs.existsSync(indexHtml), "dist/elements.html exists");
if (fs.existsSync(indexHtml)) {
  const elementsHtml = fs.readFileSync(indexHtml, "utf8");
  const parsed = StudioProtocolInternals.parseElementPayloadsFromHtml(elementsHtml);
  check(parsed.payloads.length === 0 && parsed.invalidPayloadCount === 0, "elements index has no stray payloads", `payloads=${parsed.payloads.length}`);
  check(!/All 106/i.test(elementsHtml), "elements.html does not claim 'All 106'");
}
const sitemap = fs.readFileSync(path.join(distDir, "sitemap.xml"), "utf8");
check(sitemap.includes("https://effects.davidade.xyz/elements</loc>"), "sitemap includes /elements");
for (const def of ELEMENT_DEFS) {
  check(sitemap.includes(`https://effects.davidade.xyz/elements/${def.slug}</loc>`), `sitemap includes /elements/${def.slug}`);
}
const llms = fs.readFileSync(path.join(distDir, "llms.txt"), "utf8");
check(llms.includes("## Remotion Elements"), "llms.txt has Remotion Elements section");
for (const def of ELEMENT_DEFS) {
  check(llms.includes(`npx remotion elements use https://effects.davidade.xyz/elements/${def.slug}`), `llms.txt CLI line for ${def.slug}`);
}
for (const slug of EXCLUDED_SLUGS) {
  check(!fs.existsSync(path.join(sourcesDir, `${slug}.element.tsx`)), `excluded source absent: ${slug}`);
  check(!fs.existsSync(path.join(distDir, "elements", `${slug}.html`)), `excluded dist page absent: ${slug}`);
  check(!sitemap.includes(`https://effects.davidade.xyz/elements/${slug}</loc>`), `excluded slug absent from sitemap: ${slug}`);
  check(!llms.includes(`https://effects.davidade.xyz/elements/${slug}`), `excluded slug absent from llms.txt: ${slug}`);
}

// 7. Header rules: no X-Frame-Options, no restrictive frame-ancestors
const vercel = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8")) as {
  headers?: { headers?: { key: string; value: string }[] }[];
  rewrites?: unknown;
};
const headerText = JSON.stringify(vercel);
check(!/x-frame-options/i.test(headerText), "vercel.json has no X-Frame-Options");
check(!/frame-ancestors/i.test(headerText), "vercel.json has no frame-ancestors CSP");

// 8. No relative imports inside Element sources + MIT credit header
for (const def of ELEMENT_DEFS) {
  const sourceCode = fs.readFileSync(path.join(sourcesDir, def.sourceFile), "utf8");
  const relativeImports = sourceCode.match(/from\s+["']\.{1,2}\//g) ?? [];
  check(relativeImports.length === 0, `${def.slug}: no relative imports`, relativeImports.join(", ") || "none");
  check(sourceCode.split("\n")[0] === MIT_LINE, `${def.slug}: MIT credit line at top`);
}

// 9. Repository guardrails: original root effects and the 6 preserved Elements untouched.
const git = (args: string[]) => {
  try {
    return execFileSync("git", args, { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    return e instanceof Error && "stdout" in e ? String((e as { stdout?: string }).stdout ?? "") : String(e);
  }
};
const rootDiff = git(["diff", "23e20a5", "--", ":!gallery"]);
check(rootDiff.trim() === "", "original root effect files untouched vs 23e20a5", rootDiff.trim().slice(0, 200));
for (const slug of PRESERVED_SLUGS) {
  const preservedDiff = git(["diff", "005512f", "--", `gallery/src/elements/sources/${slug}.element.tsx`]);
  check(preservedDiff.trim() === "", `preserved Element untouched: ${slug}.element.tsx`, preservedDiff.trim().slice(0, 200));
}

console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : `${failures} CHECK(S) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
