import type { LucideIcon } from "lucide-react";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

type Props = {
  htmlFor: string;
  value: string;
  selected?: boolean;
  title: string;
  bullets?: string[];
  icon?: LucideIcon;
  footer?: ReactNode;
  className?: string;
  compact?: boolean;
};

export function OptionTile({
  htmlFor,
  value,
  selected,
  title,
  bullets = [],
  icon: Icon,
  footer,
  className,
  compact,
}: Props) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "squircle-lg micro-lift group relative flex cursor-pointer gap-3 border border-transparent p-4 transition-all duration-300",
        "surface-sunken hover:border-accent-muted hover:bg-accent-muted/60",
        selected &&
          "border-primary/40 bg-accent-muted ring-2 ring-primary/25 shadow-sm",
        compact && "p-3",
        className,
      )}
    >
      <RadioGroupItem
        value={value}
        id={htmlFor}
        className="sr-only"
        aria-hidden
      />

      {Icon ? (
        <span
          className={cn(
            "squircle flex size-10 shrink-0 items-center justify-center bg-accent-muted text-primary transition-transform duration-300",
            selected && "scale-105",
            compact && "size-9",
          )}
        >
          <Icon className="size-5" aria-hidden />
        </span>
      ) : null}

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <span className="font-medium leading-snug">{title}</span>
          <span
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-muted-foreground/30 bg-transparent",
            )}
            aria-hidden
          >
            {selected ? (
              <Check className="size-3 animate-scale-in" strokeWidth={3} />
            ) : null}
          </span>
        </div>

        {bullets.length > 0 ? (
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {bullets.map((b) => (
              <li key={b} className="flex gap-2 leading-snug">
                <span className="text-primary/50" aria-hidden>
                  ·
                </span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {footer ? <div className="mt-3">{footer}</div> : null}
      </div>
    </label>
  );
}
