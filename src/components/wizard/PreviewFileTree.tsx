"use client";

import { useState } from "react";
import { ChevronDownIcon, ChevronRightIcon, FileIcon, FolderIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PreviewTreeNode } from "@/lib/generator";

type Props = {
  slug: string;
  nodes: PreviewTreeNode[];
  previewablePaths: Set<string>;
  onSelectFile: (path: string) => void;
};

export function PreviewFileTree({
  slug,
  nodes,
  previewablePaths,
  onSelectFile,
}: Props) {
  return (
    <ul className="list-none font-mono text-[11px] leading-relaxed">
      <li className="font-medium text-foreground">{slug}/</li>
      {nodes.map((node) => (
        <TreeNode
          key={node.path || node.name}
          node={node}
          depth={1}
          previewablePaths={previewablePaths}
          onSelectFile={onSelectFile}
        />
      ))}
    </ul>
  );
}

function TreeNode({
  node,
  depth,
  previewablePaths,
  onSelectFile,
}: {
  node: PreviewTreeNode;
  depth: number;
  previewablePaths: Set<string>;
  onSelectFile: (path: string) => void;
}) {
  const isFolder = node.children.length > 0;
  const [open, setOpen] = useState(true);
  const isPreviewable = previewablePaths.has(node.path);
  const isBootstrapNative =
    !isFolder &&
    !isPreviewable &&
    (node.path.startsWith("android/") || node.path.startsWith("ios/"));
  const isBinaryFile = !isFolder && !isPreviewable && !isBootstrapNative;

  const paddingLeft = `${depth * 0.75}rem`;

  if (isFolder) {
    return (
      <li>
        <button
          type="button"
          className="flex w-full items-center gap-1 rounded px-1 py-0.5 text-left hover:bg-muted/60"
          style={{ paddingLeft }}
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
        >
          {open ? (
            <ChevronDownIcon className="size-3 shrink-0 opacity-60" />
          ) : (
            <ChevronRightIcon className="size-3 shrink-0 opacity-60" />
          )}
          <FolderIcon className="size-3 shrink-0 text-amber-600/80 dark:text-amber-500/80" />
          <span>{node.name}/</span>
        </button>
        {open ? (
          <ul className="list-none">
            {node.children.map((child) => (
              <TreeNode
                key={child.path || child.name}
                node={child}
                depth={depth + 1}
                previewablePaths={previewablePaths}
                onSelectFile={onSelectFile}
              />
            ))}
          </ul>
        ) : null}
      </li>
    );
  }

  if (isBootstrapNative) {
    return (
      <li
        className="flex items-center gap-1 px-1 py-0.5 text-muted-foreground/70"
        style={{ paddingLeft }}
        title="Added when you run ./scripts/bootstrap-native.sh (not in ZIP)"
      >
        <span className="inline-block w-3 shrink-0" />
        <FolderIcon className="size-3 shrink-0 text-amber-600/50" />
        <span>{node.name}</span>
      </li>
    );
  }

  if (isBinaryFile) {
    return (
      <li
        className="flex items-center gap-1 px-1 py-0.5 text-muted-foreground/60"
        style={{ paddingLeft }}
        title="Binary file — not previewable"
      >
        <span className="inline-block w-3 shrink-0" />
        <FileIcon className="size-3 shrink-0 opacity-40" />
        <span>{node.name}</span>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        className={cn(
          "flex w-full items-center gap-1 rounded px-1 py-0.5 text-left",
          "text-foreground hover:bg-primary/10 hover:text-primary",
        )}
        style={{ paddingLeft }}
        onClick={() => onSelectFile(node.path)}
      >
        <span className="inline-block w-3 shrink-0" />
        <FileIcon className="size-3 shrink-0 text-blue-500/80" />
        <span>{node.name}</span>
      </button>
    </li>
  );
}
