import type { GenerationConfig } from "./types";

/** Install dependencies (matches generated package.json scripts). */
export function installCommand(pm: GenerationConfig["packageManager"]): string {
  switch (pm) {
    case "yarn":
      return "yarn";
    case "pnpm":
      return "pnpm install";
    default:
      return "npm install";
  }
}

function runScript(
  pm: GenerationConfig["packageManager"],
  script: string,
): string {
  switch (pm) {
    case "yarn":
      return `yarn ${script}`;
    case "pnpm":
      return `pnpm ${script}`;
    default:
      return `npm run ${script}`;
  }
}

/** Start Metro / dev server for the chosen runtime and package manager. */
export function startCommand(
  pm: GenerationConfig["packageManager"],
  runtime: GenerationConfig["runtime"],
): string {
  if (pm === "npm" && runtime === "expo") {
    return "npx expo start";
  }
  return runScript(pm, "start");
}

export function androidCommand(pm: GenerationConfig["packageManager"]): string {
  return runScript(pm, "android");
}

export function iosCommand(pm: GenerationConfig["packageManager"]): string {
  return runScript(pm, "ios");
}

/** Copy-paste block: cd → install → [bootstrap] → start (one command per line). */
export function buildInstallSnippet(config: GenerationConfig): string {
  const lines = [`cd ${config.slug}`, installCommand(config.packageManager)];

  if (config.runtime === "rn-cli") {
    lines.push("./scripts/bootstrap-native.sh  # first time only");
  }

  lines.push(startCommand(config.packageManager, config.runtime));
  return lines.join("\n");
}

/** Bash code-fence lines for generated README install sections. */
export function buildReadmeInstallLines(config: GenerationConfig): string[] {
  const lines = [`cd ${config.slug}`, installCommand(config.packageManager)];

  if (config.runtime === "rn-cli") {
    return lines;
  }

  lines.push(startCommand(config.packageManager, config.runtime));
  return lines;
}
