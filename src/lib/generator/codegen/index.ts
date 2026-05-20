import type { GenerationConfig } from "../types";
import { buildCliGeneratedFileList } from "./cli";
import { buildExpoGeneratedFileList } from "./expo";
import type { GeneratedFile } from "./types";

export type { GeneratedFile } from "./types";

export function buildGeneratedFileList(
  config: GenerationConfig
): GeneratedFile[] {
  if (config.runtime === "rn-cli") {
    return buildCliGeneratedFileList(config);
  }
  return buildExpoGeneratedFileList(config);
}
