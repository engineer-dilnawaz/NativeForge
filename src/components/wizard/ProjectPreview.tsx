"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CodePreviewModal } from "@/components/wizard/CodePreviewModal";
import { InstallSnippetBlock } from "@/components/wizard/InstallSnippetBlock";
import { PreviewFileTree } from "@/components/wizard/PreviewFileTree";
import type { GenerationConfig } from "@/lib/generator";
import {
  getGeneratedTextFileContents,
  getProjectPreview,
} from "@/lib/generator/preview";
type Props = {
  config: GenerationConfig;
  stepKey?: number;
};

export function ProjectPreview({ config, stepKey = 0 }: Props) {
  const [openFile, setOpenFile] = useState<string | null>(null);
  const preview = useMemo(() => getProjectPreview(config), [config]);
  const filesByPath = useMemo(
    () => getGeneratedTextFileContents(config),
    [config],
  );
  const previewablePaths = useMemo(
    () => new Set(Object.keys(filesByPath)),
    [filesByPath],
  );

  return (
    <>
      <Card className="micro-lift surface-raised">
        <CardHeader className="pb-2">
          <CardTitle className="font-display text-base">Your project</CardTitle>
          <CardDescription>
            <span className="font-mono text-foreground">{preview.slug}/</span>
            {" — "}updates as you configure. Click a file to inspect source.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">
              {preview.runtime === "expo" ? "Expo" : "RN CLI"}
            </Badge>
            <Badge variant="secondary">{preview.template}</Badge>
            <Badge variant="secondary">{preview.architecture}</Badge>
            <Badge key={preview.fileCount} className="file-count-pulse">
              {preview.fileCount} files
            </Badge>
          </div>

          <div className="text-xs text-muted-foreground">
            {preview.topLevelFolders.length > 0 ? (
              <span>{preview.topLevelFolders.join(" · ")}</span>
            ) : (
              <span>Root scaffold</span>
            )}
          </div>

          <div
            key={stepKey}
            className="wizard-blueprint squircle-lg max-h-[min(28rem,50vh)] min-h-[320px] overflow-auto p-4 animate-step-in"
          >
            <PreviewFileTree
              slug={preview.slug}
              nodes={preview.tree}
              previewablePaths={previewablePaths}
              onSelectFile={setOpenFile}
            />
          </div>

          {preview.runtime === "rn-cli" ? (
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              <code className="font-mono text-foreground">android/</code> and{" "}
              <code className="font-mono text-foreground">ios/</code> appear after
              you run{" "}
              <code className="font-mono text-foreground">
                ./scripts/bootstrap-native.sh
              </code>{" "}
              (not inside the ZIP).
            </p>
          ) : null}

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              After extract
            </p>
            <InstallSnippetBlock snippet={preview.installSnippet} />
          </div>
        </CardContent>
      </Card>

      <CodePreviewModal
        open={openFile !== null}
        filePath={openFile}
        content={openFile ? (filesByPath[openFile] ?? "") : ""}
        onClose={() => setOpenFile(null)}
      />
    </>
  );
}
