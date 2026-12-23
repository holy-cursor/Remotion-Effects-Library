import type { AddElementLibraryToStudioResult, InstallInStudioResult } from "@remotion/studio-protocol";

export type StudioActionStatus =
  | { kind: "idle" }
  | { kind: "pending" }
  | { kind: "ok"; msg: string }
  | { kind: "error"; code?: string; msg: string };

export function formatInstallResult(result: InstallInStudioResult): StudioActionStatus {
  if (result.success) {
    const where = result.target.projectName ?? result.target.studioOrigin;
    return { kind: "ok", msg: `Check Remotion Studio (${where}) to confirm the install.` };
  }
  switch (result.code) {
    case "no-compatible-studio":
      return {
        kind: "error",
        code: result.code,
        msg: "No running Remotion Studio found. Start Remotion Studio (4.0.551+) locally, then try again.",
      };
    case "no-installable-target":
      return {
        kind: "error",
        code: result.code,
        msg: "Focus the Remotion Studio tab you want to install into, then try again.",
      };
    case "studio-upgrade-required":
      return {
        kind: "error",
        code: result.code,
        msg: "Your running Remotion Studio needs an update to support Elements. Upgrade Remotion to 4.0.551+ and try again.",
      };
    case "loopback-network-permission-denied":
      return {
        kind: "error",
        code: result.code,
        msg: "Allow local network access in your browser prompt so this page can reach Remotion Studio, or drag the Element into Studio.",
      };
    case "unsupported-origin":
      return {
        kind: "error",
        code: result.code,
        msg: "Remotion Studio only accepts browser installs from HTTPS or localhost/127.0.0.1.",
      };
    default:
      return { kind: "error", code: result.code, msg: `${result.message} (${result.code})` };
  }
}

export function formatAddLibraryResult(result: AddElementLibraryToStudioResult): StudioActionStatus {
  if (result.success) {
    const where = result.target.projectName ?? result.target.studioOrigin;
    return { kind: "ok", msg: `Check Remotion Studio (${where}) to confirm adding the library.` };
  }
  switch (result.code) {
    case "no-compatible-studio":
      return {
        kind: "error",
        code: result.code,
        msg: "No running Remotion Studio found. Start Remotion Studio (4.0.551+) locally, then try again.",
      };
    case "no-configurable-target":
      return {
        kind: "error",
        code: result.code,
        msg: "Focus the Remotion Studio tab you want to add this library to, then try again.",
      };
    case "studio-upgrade-required":
      return {
        kind: "error",
        code: result.code,
        msg: "Your running Remotion Studio needs an update to support Element Libraries. Upgrade Remotion to 4.0.551+ and try again.",
      };
    case "no-config-file":
      return {
        kind: "error",
        code: result.code,
        msg: "That Remotion project does not have a remotion.config.ts file yet. Create one, then try again.",
      };
    case "unsupported-origin":
      return {
        kind: "error",
        code: result.code,
        msg: "Remotion Studio only accepts library additions from HTTPS or localhost/127.0.0.1.",
      };
    default:
      return { kind: "error", code: result.code, msg: `${result.message} (${result.code})` };
  }
}
