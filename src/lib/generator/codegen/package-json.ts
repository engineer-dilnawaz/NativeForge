import type { GenerationConfig } from "../types";
import { buildExpoPackageJsonDeps, EXPO_DEV_DEPENDENCIES } from "../deps";

export function buildPackageJsonString(config: GenerationConfig): string {
  const deps = buildExpoPackageJsonDeps(config);
  const sortedDeps = sortKeys(deps);

  const body = {
    name: config.slug,
    version: "1.0.0",
    main: "expo-router/entry",
    private: true,
    scripts: {
      start: "expo start",
      android: "expo start --android",
      ios: "expo start --ios",
      web: "expo start --web",
      lint: "expo lint",
    },
    dependencies: sortedDeps,
    devDependencies: sortKeys(EXPO_DEV_DEPENDENCIES),
  };

  return `${JSON.stringify(body, null, 2)}\n`;
}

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
