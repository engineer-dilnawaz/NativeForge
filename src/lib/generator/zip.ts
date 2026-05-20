import JSZip from "jszip";

import type { GenerationConfig } from "./types";
import { buildGeneratedFileList } from "./codegen";

export async function generateProjectZip(config: GenerationConfig): Promise<Buffer> {
  const files = buildGeneratedFileList(config);
  const zip = new JSZip();
  const folder = zip.folder(config.slug);
  if (!folder) throw new Error("Could not create zip folder");

  for (const file of files) {
    const content = file.kind === "text" ? file.content : file.content;
    folder.file(file.path, content);
  }

  return zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
  });
}

export function listGeneratedPaths(config: GenerationConfig): string[] {
  return buildGeneratedFileList(config)
    .map((f) => `${config.slug}/${f.path}`)
    .sort((a, b) => a.localeCompare(b));
}
