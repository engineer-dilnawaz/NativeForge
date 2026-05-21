import type { GenerationConfig } from "./types";

/** Pinned for generated projects — keep in sync with npm / Expo SDK releases. */
export const GENERATOR_REACT_VERSION = "19.2.6";
export const GENERATOR_REACT_NATIVE_VERSION = "0.85.3";
export const GENERATOR_EXPO_SDK_VERSION = "~55.0.0";

/**
 * Dependency versions pinned for Expo SDK 55 + Expo Router.
 * Consumers should run `npx expo install --fix` if Expo reports mismatches.
 */
export const EXPO_DEPENDENCIES: Record<string, string> = {
  expo: GENERATOR_EXPO_SDK_VERSION,
  "expo-constants": "~55.0.0",
  "expo-linking": "~55.0.0",
  "expo-router": "~55.0.0",
  "expo-status-bar": "~55.0.0",
  react: GENERATOR_REACT_VERSION,
  "react-dom": GENERATOR_REACT_VERSION,
  "react-native": GENERATOR_REACT_NATIVE_VERSION,
  "react-native-safe-area-context": "~5.8.0",
  "react-native-screens": "~4.25.0",
};

export const EXPO_DEV_DEPENDENCIES: Record<string, string> = {
  typescript: "~6.0.3",
  "@types/react": "~19.2.15",
  eslint: "^9.18.0",
  "eslint-config-expo": "~55.0.0",
  prettier: "^3.4.2",
};

const NAVIGATION_DEPENDENCIES: Record<string, string> = {
  "@react-navigation/native": "^7.0.14",
  "@react-navigation/native-stack": "^7.3.31",
  "react-native-gesture-handler": "~2.31.2",
};

export function mergeDependencyRecords(...parts: Record<string, string>[]) {
  const out: Record<string, string> = {};
  for (const p of parts) {
    for (const [k, v] of Object.entries(p)) out[k] = v;
  }
  return out;
}

/** React Native CLI (no Expo SDK). */
export const CLI_DEPENDENCIES: Record<string, string> = {
  react: GENERATOR_REACT_VERSION,
  "react-native": GENERATOR_REACT_NATIVE_VERSION,
  "react-native-safe-area-context": "~5.8.0",
  "react-native-screens": "~4.25.0",
};

export const CLI_DEV_DEPENDENCIES: Record<string, string> = {
  typescript: "~6.0.3",
  "@types/react": "~19.2.15",
  "@react-native/babel-preset": GENERATOR_REACT_NATIVE_VERSION,
  "@react-native/metro-config": GENERATOR_REACT_NATIVE_VERSION,
  "@react-native/typescript-config": GENERATOR_REACT_NATIVE_VERSION,
  prettier: "^3.4.2",
};

function applyFeatureDependencies(
  deps: Record<string, string>,
  config: GenerationConfig,
  runtime: GenerationConfig["runtime"],
) {
  const f = config.features;

  if (runtime === "expo" && f.navigation) {
    Object.assign(deps, NAVIGATION_DEPENDENCIES);
  }
  if (runtime === "rn-cli") {
    Object.assign(deps, NAVIGATION_DEPENDENCIES);
  }

  if (f.stateZustand) Object.assign(deps, { zustand: "^5.0.10" });
  if (f.tanstackQuery)
    Object.assign(deps, { "@tanstack/react-query": "^5.90.17" });
  if (f.axios) Object.assign(deps, { axios: "^1.13.5" });
  if (f.rhfAndZod)
    Object.assign(deps, {
      "react-hook-form": "^7.71.1",
      "@hookform/resolvers": "^5.2.2",
      zod: "^3.23.8",
    });
  if (f.mmkv) Object.assign(deps, { "react-native-mmkv": "^3.2.1" });
  if (f.i18n) {
    if (runtime === "expo") {
      Object.assign(deps, {
        "expo-localization": "~55.0.0",
        i18next: "^25.0.12",
        "react-i18next": "^15.7.8",
      });
    } else {
      Object.assign(deps, {
        "react-native-localize": "^3.4.1",
        i18next: "^25.0.12",
        "react-i18next": "^15.7.8",
      });
    }
  }
  if (f.reanimated)
    Object.assign(deps, { "react-native-reanimated": "~4.3.1" });

  if (f.styling === "nativewind") {
    Object.assign(deps, {
      nativewind: "^4.2.1",
      tailwindcss: "^3.4.17",
    });
  }

  if (f.secureStore) {
    if (runtime === "expo") {
      Object.assign(deps, { "expo-secure-store": "~55.0.0" });
    }
  }

  if (f.flashList) {
    Object.assign(deps, { "@shopify/flash-list": "^2.2.0" });
  }

  if (f.envValidation && !f.rhfAndZod) {
    Object.assign(deps, { zod: "^3.23.8" });
  }

  if (config.template === "tabs" && runtime === "expo") {
    Object.assign(deps, {
      "@react-navigation/bottom-tabs": "^7.3.31",
    });
  }
}

export function buildExpoPackageJsonDeps(config: GenerationConfig) {
  const deps = mergeDependencyRecords(EXPO_DEPENDENCIES);
  applyFeatureDependencies(deps, config, "expo");
  return deps;
}

export function buildCliPackageJsonDeps(config: GenerationConfig) {
  const deps = mergeDependencyRecords(CLI_DEPENDENCIES);
  applyFeatureDependencies(deps, config, "rn-cli");
  return deps;
}

/** @deprecated Use buildExpoPackageJsonDeps */
export function buildPackageJsonDeps(config: GenerationConfig) {
  return config.runtime === "rn-cli"
    ? buildCliPackageJsonDeps(config)
    : buildExpoPackageJsonDeps(config);
}
