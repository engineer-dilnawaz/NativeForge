import type { GenerationConfig } from "../types";
import { buildCliGeneratedFileList } from "./cli";
import { buildDevToolkitFiles, buildDevToolkitFilesSync } from "./dev-toolkit";
import { buildExpoGeneratedFileList } from "./expo";
import { buildNativeforgeSetupScript } from "./setup-script";
import type { GeneratedFile } from "./types";

export type { GeneratedFile } from "./types";

function buildBaseFileList(config: GenerationConfig): GeneratedFile[] {
  return config.runtime === "rn-cli"
    ? buildCliGeneratedFileList(config)
    : buildExpoGeneratedFileList(config);
}

function composeExtrasSync(config: GenerationConfig): GeneratedFile[] {
  const extras: GeneratedFile[] = [
    {
      path: "scripts/nativeforge-setup.sh",
      kind: "text",
      content: buildNativeforgeSetupScript(config),
    },
  ];
  if (config.features.devToolkit) {
    extras.push(...buildDevToolkitFilesSync(config));
  }
  return extras;
}

/** Client-safe preview (no upstream fetch). */
export function buildGeneratedFileListSync(
  config: GenerationConfig,
): GeneratedFile[] {
  return [...buildBaseFileList(config), ...composeExtrasSync(config)];
}

export async function buildGeneratedFileList(
  config: GenerationConfig,
): Promise<GeneratedFile[]> {
  const files = buildGeneratedFileListSync(config);
  if (!config.features.devToolkit) return files;

  const toolkit = await buildDevToolkitFiles(config);
  const withoutToolkit = files.filter(
    (f) =>
      !f.path.startsWith(".github/") &&
      !f.path.startsWith(".vscode/") &&
      f.path !== "jest.config.js" &&
      f.path !== "__tests__/app.test.ts" &&
      f.path !== "AGENTS.md",
  );
  return [...withoutToolkit, ...toolkit];
}
