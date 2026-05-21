import type { GenerationConfig } from "../types";
import {
  androidCommand,
  installCommand,
  iosCommand,
  startCommand,
} from "../install-commands";

export function buildNativeforgeSetupScript(config: GenerationConfig): string {
  const install = installCommand(config.packageManager);
  const start = startCommand(config.packageManager, config.runtime);
  const lines = [
    "#!/usr/bin/env bash",
    "set -euo pipefail",
    'ROOT="$(cd "$(dirname "$0")/.." && pwd)"',
    'cd "$ROOT"',
    "",
    "# NativeForge post-install — runs official tooling where possible",
    `echo "Installing dependencies (${config.packageManager})…"`,
    install,
    "",
  ];

  if (config.runtime === "expo") {
    lines.push(
      'if command -v npx >/dev/null 2>&1; then',
      '  echo "Aligning Expo dependency versions…"',
      "  npx expo install --fix || true",
      "fi",
      "",
      "echo \"\"",
      "echo \"Next (optional):\"",
      'echo "  npx eas-cli@latest build:configure   # EAS Build"',
      'echo "  npx expo prebuild                     # custom native modules (MMKV, etc.)"',
    );
  } else {
    lines.push(
      'if [ ! -d android ] || [ ! -d ios ]; then',
      '  echo "Scaffolding native projects…"',
      "  bash scripts/bootstrap-native.sh",
      "fi",
      "",
      'echo "iOS pods (macOS only):"',
      `echo "  cd ios && pod install && cd .. && ${iosCommand(config.packageManager)}"`,
      'echo "Android:"',
      `echo "  ${androidCommand(config.packageManager)}"`,
    );
  }

  lines.push(
    "",
    'echo ""',
    'echo "Start dev server:"',
    `echo "  ${start}"`,
    "",
  );

  return lines.join("\n");
}
