"use client";

import { cn } from "@/lib/utils";

type Props = {
  steps: readonly string[];
  currentStep: number;
  busy?: boolean;
  onGoToStep: (index: number) => void;
};

export function WizardStepper({
  steps,
  currentStep,
  busy = false,
  onGoToStep,
}: Props) {
  return (
    <nav
      aria-label="Wizard progress"
      className="squircle-lg surface-sunken flex flex-wrap gap-1 p-1.5"
    >
      {steps.map((label, i) => {
        const isCurrent = i === currentStep;
        const isPast = i < currentStep;
        const pillClass = cn(
          "squircle px-3 py-1.5 text-xs font-medium transition-colors duration-200 focus-forge outline-none",
          isCurrent &&
            "bg-primary text-primary-foreground",
          isPast &&
            "text-foreground hover:bg-accent-muted",
          !isCurrent &&
            !isPast &&
            "text-muted-foreground",
        );

        if (isPast) {
          return (
            <button
              key={label}
              type="button"
              disabled={busy}
              aria-label={`Go to step ${i + 1}: ${label}`}
              aria-current={isCurrent ? "step" : undefined}
              className={pillClass}
              onClick={() => onGoToStep(i)}
            >
              <span className="text-muted-foreground">{i + 1}.</span> {label}
            </button>
          );
        }

        return (
          <span
            key={label}
            aria-current={isCurrent ? "step" : undefined}
            className={pillClass}
          >
            <span className={isCurrent ? "opacity-80" : undefined}>
              {i + 1}.
            </span>{" "}
            {label}
          </span>
        );
      })}
    </nav>
  );
}
