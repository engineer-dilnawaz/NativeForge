"use client";

import type { GenerationConfig } from "@/lib/generator/types";
import { getPostDownloadSteps } from "@/lib/wizard/post-download-steps";

type Props = {
  config: GenerationConfig;
};

export function PostDownloadChecklist({ config }: Props) {
  const steps = getPostDownloadSteps(config);

  return (
    <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm">
      {steps.map((step) => (
        <li key={step.id} className="marker:text-muted-foreground">
          <span className="font-medium text-foreground">{step.title}</span>
          {step.detail ? (
            <p className="mt-0.5 text-muted-foreground">{step.detail}</p>
          ) : null}
          {step.command ? (
            <code className="squircle mt-1 block bg-surface-sunken px-2 py-1 font-mono text-xs">
              {step.command}
            </code>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
