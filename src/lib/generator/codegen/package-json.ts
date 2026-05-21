import type { GenerationConfig } from "../types";
import { buildExpoPackageJsonDeps, EXPO_DEV_DEPENDENCIES, mergeDependencyRecords } from "../deps";
import {
  devToolkitDevDependencies,
  devToolkitPackageJsonScripts,
} from "./dev-toolkit";

export function buildPackageJsonString(config: GenerationConfig): string {
  const deps = buildExpoPackageJsonDeps(config);
  const sortedDeps = sortKeys(deps);

  const scripts: Record<string, string> = {
    start: "expo start",
    android: "expo start --android",
    ios: "expo start --ios",
    web: "expo start --web",
    lint: "expo lint",
    setup: "bash scripts/nativeforge-setup.sh",
  };

  if (config.features.devToolkit) {
    Object.assign(scripts, devToolkitPackageJsonScripts(config));
  }

  const devDeps = mergeDependencyRecords(
    EXPO_DEV_DEPENDENCIES,
    config.features.devToolkit
      ? devToolkitDevDependencies(config)
      : {},
  );

  const body = {
    name: config.slug,
    version: "1.0.0",
    main: "expo-router/entry",
    private: true,
    scripts,
    dependencies: sortedDeps,
    devDependencies: sortKeys(devDeps),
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
