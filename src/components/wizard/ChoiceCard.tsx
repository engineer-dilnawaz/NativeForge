import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type Props = {
  htmlFor: string;
  selected?: boolean;
  children: ReactNode;
  className?: string;
};

export function ChoiceCard({ htmlFor, selected, children, className }: Props) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "squircle-lg flex cursor-pointer items-start gap-3 p-4 transition-colors duration-200",
        "surface-sunken hover:bg-accent-muted",
        selected && "bg-accent-muted ring-0",
        className,
      )}
    >
      {children}
    </label>
  );
}
