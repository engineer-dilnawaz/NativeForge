"use client";

import { AlertTriangle, Info } from "lucide-react";

import type { CompatibilityWarning } from "@/lib/wizard/compatibility";
import { cn } from "@/lib/utils";

type Props = {
  warnings: CompatibilityWarning[];
  className?: string;
};

export function CompatibilityHints({ warnings, className }: Props) {
  if (warnings.length === 0) return null;

  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {warnings.map((w) => (
        <li
          key={w.id}
          className={cn(
            "squircle flex gap-2 rounded-lg border px-3 py-2 text-sm",
            w.level === "warning"
              ? "border-amber-500/30 bg-amber-500/10 text-amber-950 dark:text-amber-100"
              : "border-border bg-surface-sunken text-muted-foreground",
          )}
        >
          {w.level === "warning" ? (
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
          ) : (
            <Info className="mt-0.5 size-4 shrink-0" />
          )}
          <span>
            {w.message}{" "}
            {w.docUrl ? (
              <a
                href={w.docUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                Docs
              </a>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
