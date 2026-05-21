import type { GenerationConfig } from "./types";
import { buildGeneratedFileListSync } from "./codegen";
import { buildInstallSnippet } from "./install-commands";

export type PreviewTreeNode = {
  name: string;
  path: string;
  children: PreviewTreeNode[];
};

export type ProjectPreview = {
  slug: string;
  runtime: GenerationConfig["runtime"];
  template: GenerationConfig["template"];
  architecture: GenerationConfig["architecture"];
  fileCount: number;
  tree: PreviewTreeNode[];
  topLevelFolders: string[];
  installSnippet: string;
};

export function buildPreviewTree(paths: string[]): PreviewTreeNode[] {
  const root: PreviewTreeNode = { name: "", path: "", children: [] };

  for (const full of paths) {
    const rel = full.split("/").filter(Boolean).slice(1);
    let cursor = root;
    for (let i = 0; i < rel.length; i++) {
      const segment = rel[i]!;
      let child = cursor.children.find((c) => c.name === segment);
      if (!child) {
        child = {
          name: segment,
          path: rel.slice(0, i + 1).join("/"),
          children: [],
        };
        cursor.children.push(child);
      }
      cursor = child;
    }
  }

  const sortNodes = (nodes: PreviewTreeNode[]): PreviewTreeNode[] =>
    nodes
      .sort((a, b) => {
        const aDir = a.children.length > 0;
        const bDir = b.children.length > 0;
        if (aDir !== bDir) return aDir ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .map((n) => ({ ...n, children: sortNodes(n.children) }));

  return sortNodes(root.children);
}

export function getGeneratedTextFileContents(
  config: GenerationConfig,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const file of buildGeneratedFileListSync(config)) {
    if (file.kind === "text") {
      out[file.path] = file.content;
    }
  }
  return out;
}

export function getCliNativePreviewPaths(slug: string): string[] {
  const appName = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
  return [
    `${slug}/android/app/build.gradle`,
    `${slug}/android/app/src/main/`,
    `${slug}/android/build.gradle`,
    `${slug}/ios/${appName}/Info.plist`,
    `${slug}/ios/Podfile`,
    `${slug}/ios/${appName}.xcodeproj/`,
  ];
}

export function getProjectPreview(config: GenerationConfig): ProjectPreview {
  const generated = buildGeneratedFileListSync(config).map(
    (f) => `${config.slug}/${f.path}`,
  );
  const native =
    config.runtime === "rn-cli" ? getCliNativePreviewPaths(config.slug) : [];
  const paths = [...generated, ...native];
  const tree = buildPreviewTree(paths);
  const topLevelFolders = [
    ...new Set(
      paths
        .map((p) => p.split("/")[1])
        .filter((s): s is string => Boolean(s) && !s.includes("."))
    ),
  ].sort();

  return {
    slug: config.slug,
    runtime: config.runtime,
    template: config.template,
    architecture: config.architecture,
    fileCount: paths.length,
    tree,
    topLevelFolders,
    installSnippet: buildInstallSnippet(config),
  };
}
