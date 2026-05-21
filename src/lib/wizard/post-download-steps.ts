import type { GenerationConfig } from "@/lib/generator/types";
import { installCommand, startCommand } from "@/lib/generator/install-commands";

export type PostDownloadStep = {
  id: string;
  title: string;
  detail?: string;
  command?: string;
};

export function getPostDownloadSteps(config: GenerationConfig): PostDownloadStep[] {
  const install = installCommand(config.packageManager);
  const start = startCommand(config.packageManager, config.runtime);

  const steps: PostDownloadStep[] = [
    {
      id: "unzip",
      title: "Unzip and open the project folder",
    },
    {
      id: "setup",
      title: "Run the NativeForge setup script (recommended)",
      command: "bash scripts/nativeforge-setup.sh",
      detail: "Installs deps and runs expo install --fix on Expo projects.",
    },
    {
      id: "install",
      title: "Or install manually",
      command: install,
    },
    {
      id: "env",
      title: "Copy environment template",
      command: "cp .env.example .env",
      detail: "Set EXPO_PUBLIC_API_URL or API_URL for your backend.",
    },
    {
      id: "assets",
      title: "Replace placeholder assets",
      detail: "Swap files under assets/ with your icon and splash.",
    },
    {
      id: "start",
      title: "Start the dev server",
      command: start,
    },
  ];

  if (config.features.mmkv || config.features.secureStore) {
    steps.push({
      id: "prebuild",
      title: "Custom native modules",
      command:
        config.runtime === "expo"
          ? "npx expo prebuild"
          : "./scripts/bootstrap-native.sh",
      detail: "Required for MMKV / some storage APIs outside Expo Go.",
    });
  }

  if (config.features.styling === "nativewind") {
    steps.push({
      id: "cache",
      title: "Clear Metro cache if styles look wrong",
      command:
        config.runtime === "expo"
          ? "npx expo start -c"
          : "npx react-native start --reset-cache",
    });
  }

  if (config.features.devToolkit && config.runtime === "expo") {
    steps.push({
      id: "eas",
      title: "Configure EAS Build (optional)",
      command: "npx eas-cli@latest build:configure",
    });
    steps.push({
      id: "test",
      title: "Run tests",
      command: `${config.packageManager} test`,
    });
  }

  if (config.runtime === "rn-cli") {
    steps.push({
      id: "native",
      title: "Generate android/ and ios/ if missing",
      command: "bash scripts/bootstrap-native.sh",
    });
  }

  return steps;
}
