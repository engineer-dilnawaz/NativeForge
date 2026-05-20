import type { GenerationConfig } from "../../types";
import { buildCliPackageJsonDeps, CLI_DEV_DEPENDENCIES } from "../../deps";

function sortKeys(o: Record<string, string>): Record<string, string> {
  return Object.keys(o)
    .sort((a, b) => a.localeCompare(b))
    .reduce(
      (acc, k) => {
        acc[k] = o[k]!;
        return acc;
      },
      {} as Record<string, string>
    );
}

export function buildCliPackageJsonString(config: GenerationConfig): string {
  const body = {
    name: config.slug,
    version: "1.0.0",
    private: true,
    scripts: {
      start: "react-native start",
      android: "react-native run-android",
      ios: "react-native run-ios",
      lint: "eslint .",
    },
    dependencies: sortKeys(buildCliPackageJsonDeps(config)),
    devDependencies: sortKeys(CLI_DEV_DEPENDENCIES),
  };

  return `${JSON.stringify(body, null, 2)}\n`;
}
