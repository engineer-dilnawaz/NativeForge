"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

type Props = {
  snippet: string;
  className?: string;
};

export function InstallSnippetBlock({ snippet, className }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={className ?? "relative"}>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="absolute top-2 right-2 z-10"
        aria-label={copied ? "Copied" : "Copy install commands"}
        onClick={() => void copy()}
      >
        {copied ? (
          <CheckIcon className="size-3.5 text-primary" />
        ) : (
          <CopyIcon className="size-3.5" />
        )}
      </Button>
      <pre className="squircle whitespace-pre-wrap bg-surface-sunken p-3 pr-11 font-mono text-[10px] leading-relaxed text-muted-foreground">
        {snippet}
      </pre>
    </div>
  );
}
