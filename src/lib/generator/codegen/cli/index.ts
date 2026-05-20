import type { GenerationConfig } from "../../types";
import type { GeneratedFile } from "../types";
import { buildCliAppTsx } from "./app-entry";
import {
  BOOTSTRAP_NATIVE_SH,
  buildCliAppJson,
  buildCliBabelConfig,
  buildCliMetroConfig,
  buildCliTsConfig,
  CLI_GITIGNORE,
  CLI_INDEX_JS,
} from "./configs";
import { buildCliNavigationFiles } from "./navigation";
import { buildCliPackageJsonString } from "./package-json";
import { buildCliReadme } from "./readme";
import { buildCliScreenFiles } from "./screens";
import { buildCliSharedLibFiles } from "./shared-lib";

const PRETTIERRC = `{
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 90
}
`;

const CLI_TAILWIND = `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: { extend: {} },
  plugins: [],
};
`;

const GLOBAL_CSS = `@tailwind base;
@tailwind components;
@tailwind utilities;
`;

export function buildCliGeneratedFileList(
  config: GenerationConfig
): GeneratedFile[] {
  const texts: GeneratedFile[] = [
    { path: ".gitignore", kind: "text", content: CLI_GITIGNORE },
    { path: ".prettierrc", kind: "text", content: PRETTIERRC },
    { path: "package.json", kind: "text", content: buildCliPackageJsonString(config) },
    { path: "app.json", kind: "text", content: buildCliAppJson(config) },
    { path: "tsconfig.json", kind: "text", content: buildCliTsConfig() + "\n" },
    { path: "babel.config.js", kind: "text", content: buildCliBabelConfig(config) },
    { path: "metro.config.js", kind: "text", content: buildCliMetroConfig(config) },
    { path: "index.js", kind: "text", content: CLI_INDEX_JS },
    { path: "App.tsx", kind: "text", content: buildCliAppTsx(config) },
    { path: "README.md", kind: "text", content: buildCliReadme(config) },
    {
      path: "scripts/bootstrap-native.sh",
      kind: "text",
      content: BOOTSTRAP_NATIVE_SH,
    },
    {
      path: "scripts/NATIVE_PROJECTS.md",
      kind: "text",
      content: `# Native projects (android/ + ios/)

These folders are **not** in the ZIP. After \`npm install\`, run:

\`\`\`bash
chmod +x scripts/bootstrap-native.sh
./scripts/bootstrap-native.sh
cd ios && pod install && cd ..
\`\`\`

That copies standard React Native \`android/\` and \`ios/\` projects into this directory.
`,
    },
  ];

  if (config.features.styling === "nativewind") {
    texts.push(
      { path: "tailwind.config.js", kind: "text", content: CLI_TAILWIND },
      { path: "global.css", kind: "text", content: GLOBAL_CSS }
    );
  }

  const merge = (files: Record<string, string>) => {
    for (const [rel, body] of Object.entries(files)) {
      texts.push({ path: rel, kind: "text", content: body });
    }
  };

  merge(buildCliSharedLibFiles(config));
  merge(buildCliNavigationFiles(config));
  merge(buildCliScreenFiles(config));

  return texts;
}
