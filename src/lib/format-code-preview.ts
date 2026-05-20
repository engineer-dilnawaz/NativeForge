/** Format generated source for the preview modal (client-side). */

import type { Plugin } from "prettier";

const PRETTIER_OPTIONS = {
  printWidth: 90,
  singleQuote: true,
  trailingComma: "all" as const,
  tabWidth: 2,
  semi: true,
};

const FORMATTABLE_EXT = new Set([
  "ts",
  "tsx",
  "js",
  "jsx",
  "mjs",
  "cjs",
  "json",
  "css",
  "md",
  "yml",
  "yaml",
  "html",
]);

function extension(path: string): string {
  const base = path.split("/").pop() ?? path;
  const parts = base.split(".");
  if (parts.length < 2) return "";
  return parts.pop()?.toLowerCase() ?? "";
}

export function canFormatPreviewFile(path: string): boolean {
  return FORMATTABLE_EXT.has(extension(path));
}

export async function formatCodePreview(
  code: string,
  filePath: string,
): Promise<string> {
  if (!canFormatPreviewFile(filePath)) return code.trimEnd() + "\n";

  try {
    const prettier = await import("prettier/standalone");
    const plugins = await loadPlugins(filePath);
    const formatted = await prettier.format(code, {
      ...PRETTIER_OPTIONS,
      filepath: filePath,
      plugins,
    });
    return formatted;
  } catch {
    return normalizeWhitespace(code);
  }
}

async function loadPlugins(filePath: string): Promise<Plugin[]> {
  const ext = extension(filePath);
  const plugins: Plugin[] = [];

  if (["ts", "tsx"].includes(ext)) {
    plugins.push(
      (await import("prettier/plugins/typescript")).default as Plugin,
      (await import("prettier/plugins/estree")).default as Plugin,
    );
  }
  if (["js", "jsx", "mjs", "cjs", "json"].includes(ext)) {
    plugins.push(
      (await import("prettier/plugins/babel")).default as Plugin,
      (await import("prettier/plugins/estree")).default as Plugin,
    );
  }
  if (ext === "css") {
    plugins.push((await import("prettier/plugins/postcss")).default as Plugin);
  }
  if (ext === "md") {
    plugins.push((await import("prettier/plugins/markdown")).default as Plugin);
  }
  if (["yml", "yaml"].includes(ext)) {
    plugins.push((await import("prettier/plugins/yaml")).default as Plugin);
  }
  if (ext === "html") {
    plugins.push((await import("prettier/plugins/html")).default as Plugin);
  }

  if (plugins.length === 0) {
    plugins.push(
      (await import("prettier/plugins/typescript")).default as Plugin,
      (await import("prettier/plugins/estree")).default as Plugin,
      (await import("prettier/plugins/babel")).default as Plugin,
    );
  }

  return plugins;
}

/** Fallback when Prettier cannot parse (e.g. partial snippets). */
function normalizeWhitespace(code: string): string {
  return code
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, "  ")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd();
}
