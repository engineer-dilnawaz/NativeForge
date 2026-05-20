"use client";

import { WIZARD_STEPS } from "@/lib/wizard/wizard-options";
import { cn } from "@/lib/utils";

type Props = {
  currentStep: number;
  busy?: boolean;
  onGoToStep: (index: number) => void;
};

/** Matches `min-h-10` row + `gap-0.5` between steps */
const STEP_STRIDE = "2.625rem";
const INDICATOR_HEIGHT = "2.5rem";

export function WizardTimeline({ currentStep, busy = false, onGoToStep }: Props) {
  return (
    <nav aria-label="Wizard steps" className="sticky top-24">
      <div className="relative">
        <div
          aria-hidden
          className="wizard-step-indicator absolute left-0 w-0.5 rounded-full bg-primary"
          style={{
            height: INDICATOR_HEIGHT,
            transform: `translateY(calc(${currentStep} * ${STEP_STRIDE}))`,
          }}
        />
        <ol className="flex flex-col gap-0.5">
          {WIZARD_STEPS.map((label, i) => {
            const isCurrent = i === currentStep;
            const isPast = i < currentStep;
            const canJump = isPast && !busy;

            const rowClass = cn(
              "flex min-h-10 w-full items-center py-2 pl-3.5 text-left text-sm leading-snug transition-colors duration-200",
              isCurrent && "font-medium text-foreground",
              isPast && !isCurrent && "text-muted-foreground",
              !isCurrent && !isPast && "text-muted-foreground/70",
            );

            return (
              <li key={label}>
                {canJump ? (
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Go to ${label}`}
                    aria-current={isCurrent ? "step" : undefined}
                    className={cn(
                      rowClass,
                      "hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    )}
                    onClick={() => onGoToStep(i)}
                  >
                    {label}
                  </button>
                ) : (
                  <span
                    className={rowClass}
                    aria-current={isCurrent ? "step" : undefined}
                  >
                    {label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
