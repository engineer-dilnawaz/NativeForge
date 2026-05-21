import type { WizardPayload } from "@/lib/generator/types";

export type CompatibilityWarning = {
  id: string;
  level: "info" | "warning";
  message: string;
  docUrl?: string;
};

const DOCS = {
  mmkv: "https://docs.expo.dev/develop/development-builds/introduction/",
  nativewind: "https://www.nativewind.dev/docs/getting-started/installation",
  expoGo: "https://docs.expo.dev/get-started/expo-go/",
  secureStore: "https://docs.expo.dev/versions/latest/sdk/securestore/",
  flashList: "https://shopify.github.io/flash-list/docs/",
  eas: "https://docs.expo.dev/build/setup/",
  rnBootstrap: "https://reactnative.dev/docs/environment-setup",
} as const;

export function getCompatibilityWarnings(
  payload: WizardPayload,
): CompatibilityWarning[] {
  const w: CompatibilityWarning[] = [];
  const f = payload.features;

  if (f.mmkv) {
    w.push({
      id: "mmkv-dev-build",
      level: "warning",
      message:
        "MMKV needs a development build — limited in Expo Go. Run prebuild or use EAS.",
      docUrl: DOCS.mmkv,
    });
  }

  if (f.styling === "nativewind") {
    w.push({
      id: "nativewind-cache",
      level: "info",
      message:
        "NativeWind: if styles fail, clear Metro cache (expo start -c). Reanimated is enabled automatically.",
      docUrl: DOCS.nativewind,
    });
  }

  if (payload.runtime === "rn-cli" && f.styling === "nativewind") {
    w.push({
      id: "cli-nativewind-bootstrap",
      level: "warning",
      message:
        "RN CLI + NativeWind: run scripts/bootstrap-native.sh after install for android/ios.",
      docUrl: DOCS.rnBootstrap,
    });
  }

  if (payload.template === "auth" && !f.secureStore && !f.mmkv) {
    w.push({
      id: "auth-no-persist",
      level: "info",
      message:
        "Auth demo uses in-memory session. Enable SecureStore or MMKV to persist tokens.",
      docUrl: DOCS.secureStore,
    });
  }

  if (payload.template === "tabs" && payload.runtime !== "expo") {
    w.push({
      id: "tabs-expo-only",
      level: "warning",
      message: "Tabs template requires Expo + Expo Router. Switch runtime to Expo.",
      docUrl: DOCS.expoGo,
    });
  }

  if (f.flashList) {
    w.push({
      id: "flashlist-perf",
      level: "info",
      message: "FlashList improves list performance — use for long todo/catalog screens.",
      docUrl: DOCS.flashList,
    });
  }

  if (f.devToolkit && payload.runtime === "expo") {
    w.push({
      id: "eas-after-download",
      level: "info",
      message:
        "Dev toolkit includes CI + tests. Configure EAS after unzip: eas build:configure",
      docUrl: DOCS.eas,
    });
  }

  return w;
}
