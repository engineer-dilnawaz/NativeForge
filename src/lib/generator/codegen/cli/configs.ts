import type { GenerationConfig } from "../../types";

export function buildCliTsConfig(): string {
  return JSON.stringify(
    {
      extends: "@react-native/typescript-config/tsconfig.json",
      compilerOptions: {
        strict: true,
        baseUrl: ".",
        paths: { "@/*": ["src/*"] },
      },
      include: ["src/**/*.ts", "src/**/*.tsx", "App.tsx"],
      exclude: ["node_modules"],
    },
    null,
    2
  );
}

export function buildCliBabelConfig(config: GenerationConfig): string {
  const plugins: string[] = [];
  if (config.features.styling === "nativewind") plugins.push("'nativewind/babel'");
  if (config.features.reanimated)
    plugins.push("'react-native-reanimated/plugin'");

  const pluginBlock =
    plugins.length > 0 ? `\n  plugins: [${plugins.join(", ")}],` : "";

  return `module.exports = {
  presets: ['module:@react-native/babel-preset'],${pluginBlock}
};
`;
}

export function buildCliMetroConfig(config: GenerationConfig): string {
  if (config.features.styling === "nativewind") {
    return `const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withNativeWind } = require('nativewind/metro');

const base = getDefaultConfig(__dirname);
module.exports = withNativeWind(mergeConfig(base, {}), { input: './global.css' });
`;
  }
  return `const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

module.exports = mergeConfig(getDefaultConfig(__dirname), {});
`;
}

export const CLI_GITIGNORE = `node_modules/
android/build/
android/app/build/
ios/build/
ios/Pods/
.env
.env.*
!.env.example
*.log
.DS_Store
`;

export const CLI_INDEX_JS = `import { AppRegistry } from 'react-native';

import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
`;

export function buildCliAppJson(config: GenerationConfig): string {
  return JSON.stringify({ name: config.slug, displayName: config.displayName ?? config.projectName }, null, 2) + "\n";
}

export const BOOTSTRAP_NATIVE_SH = `#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if [ -d android ] && [ -d ios ]; then
  echo "android/ and ios/ already exist."
  exit 0
fi

NAME="$(node -p "require('./package.json').name")"
TMP="$(mktemp -d)"
echo "Scaffolding native projects (may take a minute)…"
cd "$TMP"
npx @react-native-community/cli@latest init "$NAME" --skip-install --pm npm --version 0.76.9
cp -R "$TMP/$NAME/android" "$TMP/$NAME/ios" "$ROOT/"
cd "$ROOT"
rm -rf "$TMP"
echo "Done. Next: npm install && cd ios && pod install && cd .."
`;
