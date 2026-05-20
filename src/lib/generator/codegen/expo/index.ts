import type { GenerationConfig } from "../../types";
import { buildAppJson } from "../app-json";
import { buildBabelConfig } from "../babel";
import { buildEslintConfig } from "../eslint";
import { buildMetroConfig } from "../metro";
import { buildPackageJsonString } from "../package-json";
import { expoTailwindContentGlobs } from "../layout-paths";
import { buildProjectSourceFiles } from "../routes-and-lib";
import { buildReadme } from "../readme";
import { buildRootLayout } from "../root-layout";
import { buildTsConfig } from "../tsconfig";
import type { GeneratedFile } from "../types";

const MINI_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

const GITIGNORE = `node_modules/
.expo/
dist/
web-build/
.env
.env.*
!.env.example
npm-debug.*
*.log
.DS_Store
`;

const PRETTIERRC = `{
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 90
}
`;

const EXPO_ENV_DTS = `/// <reference types="expo/types" />

// NOTE: This file should not be edited and should be in your git ignore`;

function buildTailwindConfig(config: GenerationConfig): string {
  const content = expoTailwindContentGlobs(config)
    .map((g) => `    ${g},`)
    .join("\n");
  return `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
${content}
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {},
  },
  plugins: [],
};
`;
}

const GLOBAL_CSS = `@tailwind base;
@tailwind components;
@tailwind utilities;
`;

const NATIVEWIND_ENV_DTS = `/// <reference types="nativewind/types" />
`;

export function buildExpoGeneratedFileList(
  config: GenerationConfig
): GeneratedFile[] {
  const png = Buffer.from(MINI_PNG_BASE64, "base64");
  const texts: GeneratedFile[] = [
    { path: ".gitignore", kind: "text", content: GITIGNORE },
    { path: ".prettierrc", kind: "text", content: PRETTIERRC },
    { path: "package.json", kind: "text", content: buildPackageJsonString(config) },
    { path: "tsconfig.json", kind: "text", content: buildTsConfig(config) },
    { path: "app.json", kind: "text", content: buildAppJson(config) },
    { path: "babel.config.js", kind: "text", content: buildBabelConfig(config) },
    { path: "metro.config.js", kind: "text", content: buildMetroConfig(config) },
    { path: "eslint.config.js", kind: "text", content: buildEslintConfig() },
    { path: "expo-env.d.ts", kind: "text", content: EXPO_ENV_DTS },
    { path: "README.md", kind: "text", content: buildReadme(config) },
    {
      path: "app/_layout.tsx",
      kind: "text",
      content: buildRootLayout(config),
    },
  ];

  if (config.features.styling === "nativewind") {
    texts.push(
      {
        path: "tailwind.config.js",
        kind: "text",
        content: buildTailwindConfig(config),
      },
      {
        path: "nativewind-env.d.ts",
        kind: "text",
        content: NATIVEWIND_ENV_DTS,
      },
      { path: "global.css", kind: "text", content: GLOBAL_CSS }
    );
  }

  const sources = buildProjectSourceFiles(config);
  for (const [rel, body] of Object.entries(sources)) {
    texts.push({ path: rel, kind: "text", content: body });
  }

  const binaries: GeneratedFile[] = [
    { path: "assets/icon.png", kind: "binary", content: png },
    { path: "assets/splash-icon.png", kind: "binary", content: png },
    { path: "assets/adaptive-icon.png", kind: "binary", content: png },
    { path: "assets/favicon.png", kind: "binary", content: png },
  ];

  return [...texts, ...binaries];
}
