import type { GenerationConfig } from "../../types";
import {
  buildCliPackageJsonDeps,
  CLI_DEV_DEPENDENCIES,
  mergeDependencyRecords,
} from "../../deps";
import {
  devToolkitDevDependencies,
  devToolkitPackageJsonScripts,
} from "../dev-toolkit";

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
  const scripts: Record<string, string> = {
    start: "react-native start",
    android: "react-native run-android",
    ios: "react-native run-ios",
    lint: "eslint .",
    setup: "bash scripts/nativeforge-setup.sh",
  };

  if (config.features.devToolkit) {
    Object.assign(scripts, devToolkitPackageJsonScripts(config));
  }

  const devDeps = mergeDependencyRecords(
    CLI_DEV_DEPENDENCIES,
    config.features.devToolkit
      ? devToolkitDevDependencies(config)
      : {},
  );

  const body = {
    name: config.slug,
    version: "1.0.0",
    private: true,
    scripts,
    dependencies: sortKeys(buildCliPackageJsonDeps(config)),
    devDependencies: sortKeys(devDeps),
  };

  return `${JSON.stringify(body, null, 2)}\n`;
}
