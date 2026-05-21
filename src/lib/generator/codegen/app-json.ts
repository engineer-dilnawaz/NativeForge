import type { GenerationConfig } from "../types";
import { defaultBundleIds } from "../normalize";

export function buildAppJson(config: GenerationConfig): string {
  const defaults = defaultBundleIds(config.slug);
  const iosId = config.iosBundleId ?? defaults.iosBundleId;
  const androidId = config.androidPackage ?? defaults.androidPackage;
  const body = {
    expo: {
      name: config.displayName ?? config.projectName,
      slug: config.slug,
      scheme: config.slug,
      version: "1.0.0",
      orientation: "portrait",
      icon: "./assets/icon.png",
      userInterfaceStyle: "automatic",
      splash: {
        image: "./assets/splash-icon.png",
        resizeMode: "contain" as const,
        backgroundColor: "#ffffff",
      },
      ios: {
        supportsTablet: true,
        bundleIdentifier: iosId,
      },
      android: {
        adaptiveIcon: {
          foregroundImage: "./assets/adaptive-icon.png",
          backgroundColor: "#ffffff",
        },
        package: androidId,
      },
      web: {
        favicon: "./assets/favicon.png",
      },
      plugins: ["expo-router"],
      experiments: {
        typedRoutes: true,
      },
    },
  };

  return JSON.stringify(body, null, 2) + "\n";
}
