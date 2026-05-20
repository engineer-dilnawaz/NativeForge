"use client";

import { Check } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import { OptionTile } from "@/components/wizard/OptionTile";
import { SelectionHint } from "@/components/wizard/SelectionHint";
import type { AppRuntime, FeatureSelection, StylingChoice } from "@/lib/generator/types";
import {
  PACKAGE_PRESETS,
  PACKAGE_TILES,
  STYLING_OPTIONS,
  detectActivePreset,
  type PackagePresetId,
} from "@/lib/wizard/wizard-options";
import { cn } from "@/lib/utils";

type Props = {
  runtime: AppRuntime;
  features: FeatureSelection;
  onFeaturesChange: (features: FeatureSelection) => void;
  onFeatureToggle: <K extends keyof FeatureSelection>(
    key: K,
    value: FeatureSelection[K],
  ) => void;
};

const CATEGORY_LABELS: Record<string, string> = {
  navigation: "Navigation",
  data: "Data & API",
  forms: "Forms",
  ui: "UI & motion",
  i18n: "Internationalization",
};

export function PackageBento({
  runtime,
  features,
  onFeaturesChange,
  onFeatureToggle,
}: Props) {
  const activePreset = detectActivePreset(features);

  function applyPreset(id: PackagePresetId) {
    onFeaturesChange({ ...PACKAGE_PRESETS[id].features });
  }

  const categories = [...new Set(PACKAGE_TILES.map((t) => t.category))];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Quick presets
        </Label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PACKAGE_PRESETS) as PackagePresetId[]).map((id) => {
            const preset = PACKAGE_PRESETS[id];
            const isActive = activePreset === id;
            return (
              <button
                key={id}
                type="button"
                className={cn(
                  "squircle micro-interactive flex flex-col items-start gap-0.5 border px-3 py-2 text-left transition-all duration-300",
                  isActive
                    ? "border-primary/40 bg-accent-muted ring-2 ring-primary/20"
                    : "border-transparent bg-surface-sunken hover:bg-accent-muted/60",
                )}
                onClick={() => applyPreset(id)}
              >
                <span className="text-sm font-medium">{preset.label}</span>
                <span className="text-[10px] text-muted-foreground">
                  {preset.description}
                </span>
              </button>
            );
          })}
          {activePreset === "custom" ? (
            <span className="squircle flex items-center px-3 py-2 text-xs text-muted-foreground">
              Custom mix
            </span>
          ) : null}
        </div>
      </div>

      {categories.map((category) => {
        const tiles = PACKAGE_TILES.filter((t) => t.category === category);
        return (
          <div key={category} className="flex flex-col gap-2">
            <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {CATEGORY_LABELS[category]}
            </Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {tiles.map((tile) => {
                const checked = features[tile.key] as boolean;
                const label =
                  tile.key === "navigation" && runtime === "expo"
                    ? (tile.navLabelExpo ?? tile.label)
                    : tile.key === "navigation" && runtime === "rn-cli"
                      ? (tile.navLabelCli ?? tile.label)
                      : tile.label;

                return (
                  <label
                    key={tile.key}
                    htmlFor={`pkg-${tile.key}`}
                    className={cn(
                      "squircle-lg micro-lift relative flex cursor-pointer gap-3 border p-3 transition-all duration-300",
                      checked
                        ? "border-primary/35 bg-accent-muted ring-1 ring-primary/20"
                        : "border-input bg-muted hover:border-accent-muted hover:bg-accent-muted/50",
                      tile.wide && "sm:col-span-2",
                    )}
                  >
                    <Checkbox
                      id={`pkg-${tile.key}`}
                      checked={checked}
                      onCheckedChange={(v) =>
                        onFeatureToggle(tile.key, v === true)
                      }
                      className="mt-0.5"
                    />
                    <span className="squircle flex size-8 shrink-0 items-center justify-center bg-accent-muted text-primary">
                      <tile.icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium leading-snug">
                          {label}
                        </span>
                        {checked ? (
                          <Check
                            className="size-4 shrink-0 text-primary animate-scale-in"
                            aria-hidden
                          />
                        ) : null}
                      </div>
                      <SelectionHint
                        text={tile.consequence}
                        className="mt-1.5 opacity-80"
                      />
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="flex flex-col gap-2 border-t border-border/60 pt-4">
        <Label>Styling</Label>
        <RadioGroup
          value={features.styling}
          onValueChange={(v) =>
            onFeatureToggle("styling", v as StylingChoice)
          }
          className="grid gap-2 sm:grid-cols-2"
        >
          {(Object.keys(STYLING_OPTIONS) as StylingChoice[]).map((id) => {
            const opt = STYLING_OPTIONS[id];
            return (
              <OptionTile
                key={id}
                htmlFor={`st-${id}`}
                value={id}
                selected={features.styling === id}
                title={opt.title}
                bullets={opt.bullets}
                icon={opt.icon}
                compact
              />
            );
          })}
        </RadioGroup>
        <SelectionHint
          text={STYLING_OPTIONS[features.styling].consequence}
          className="px-1"
        />
      </div>
    </div>
  );
}
