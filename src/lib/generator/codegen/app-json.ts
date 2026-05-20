import type { GenerationConfig } from "../types";

export function buildAppJson(config: GenerationConfig): string {
  const iosId = safeBundleId(config.slug, "ios");
  const androidId = safeBundleId(config.slug, "android");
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

function safeBundleId(slug: string, platform: string): string {
  const sanitized = slug.replace(/[^a-z0-9_]/gi, "").toLowerCase() || "app";
  return `dev.nativeforge.generated.${sanitized}.${platform}`;
}
