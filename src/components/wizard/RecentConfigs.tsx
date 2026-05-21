"use client";

import { Button } from "@/components/ui/button";
import type { WizardPayload } from "@/lib/generator/types";
import type { RecentConfigEntry } from "@/lib/wizard/recent-configs";

type Props = {
  entries: RecentConfigEntry[];
  onRestore: (payload: WizardPayload) => void;
};

export function RecentConfigs({ entries, onRestore }: Props) {
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Recent
      </p>
      <div className="flex flex-wrap gap-2">
        {entries.map((e) => (
          <Button
            key={e.savedAt}
            type="button"
            variant="outline"
            size="sm"
            className="h-auto py-1.5 font-normal"
            onClick={() => onRestore(e.payload)}
          >
            {e.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
