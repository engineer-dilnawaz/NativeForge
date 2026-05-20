"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { ChoiceCard } from "@/components/wizard/ChoiceCard";
import { InstallSnippetBlock } from "@/components/wizard/InstallSnippetBlock";
import { ProjectPreview } from "@/components/wizard/ProjectPreview";
import { WizardStepper } from "@/components/wizard/WizardStepper";
import type { AppRuntime, FeatureSelection, WizardPayload } from "@/lib/generator";
import {
  getProjectPreview,
  normalizePayload,
  wizardPayloadSchema,
} from "@/lib/generator";

const STEPS = [
  "Basics",
  "Template",
  "Packages",
  "Architecture",
  "Review",
  "Download",
] as const;

function defaultFeatures(): FeatureSelection {
  return {
    navigation: true,
    stateZustand: true,
    tanstackQuery: false,
    axios: false,
    rhfAndZod: false,
    mmkv: false,
    i18n: false,
    reanimated: false,
    styling: "stylesheet",
  };
}

export function WizardForm() {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [projectName, setProjectName] = useState("My App");
  const [runtime, setRuntime] = useState<AppRuntime>("expo");
  const [packageManager, setPackageManager] =
    useState<WizardPayload["packageManager"]>("npm");
  const [template, setTemplate] = useState<WizardPayload["template"]>("blank");
  const [architecture, setArchitecture] =
    useState<WizardPayload["architecture"]>("feature-based");
  const [features, setFeatures] = useState<FeatureSelection>(defaultFeatures());

  const payload = useMemo(() => {
    const p: WizardPayload = {
      projectName,
      runtime,
      packageManager,
      template,
      architecture,
      features,
    };
    return p;
  }, [projectName, runtime, packageManager, template, architecture, features]);

  const normalized = useMemo(() => normalizePayload(payload), [payload]);
  const preview = useMemo(() => getProjectPreview(normalized), [normalized]);

  async function downloadZip() {
    setBusy(true);
    setErr(null);
    try {
      const parsed = wizardPayloadSchema.safeParse(payload);
      if (!parsed.success) {
        setErr("Please fix validation errors before downloading.");
        setBusy(false);
        return;
      }
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null;
        setErr(j?.error ?? `Download failed (${res.status})`);
        setBusy(false);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nativeforge-${normalized.slug}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      setStep(5);
    } catch {
      setErr("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function updateFeature<K extends keyof FeatureSelection>(
    key: K,
    value: FeatureSelection[K],
  ) {
    setFeatures((f) => {
      const next = { ...f, [key]: value };
      if (key === "styling" && value === "nativewind") {
        next.reanimated = true;
      }
      return next;
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <header className="max-w-2xl animate-rise">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Project generator
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Configure your starter — the live preview updates as you go.
        </p>
      </header>

      <WizardStepper
        steps={STEPS}
        currentStep={step}
        busy={busy}
        onGoToStep={setStep}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <Card className="animate-rise-delay-1 min-w-0">
        <CardHeader>
          <CardTitle>{STEPS[step]}</CardTitle>
          <CardDescription>
            Expo or React Native CLI — output updates in the preview panel.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {step === 0 && (
            <>
              <div className="grid gap-2">
                <Label htmlFor="name">Project name</Label>
                <Input
                  id="name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="My Expo App"
                />
              </div>
              <div className="grid gap-2">
                <Label>Package manager</Label>
                <RadioGroup
                  value={packageManager}
                  onValueChange={(v) =>
                    setPackageManager(v as WizardPayload["packageManager"])
                  }
                  className="flex flex-wrap gap-4"
                >
                  {(["npm", "yarn", "pnpm"] as const).map((pm) => (
                    <div key={pm} className="flex items-center gap-2">
                      <RadioGroupItem value={pm} id={`pm-${pm}`} />
                      <Label htmlFor={`pm-${pm}`}>{pm}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
              <div className="grid gap-2">
                <Label>Project type</Label>
                <RadioGroup
                  value={runtime}
                  onValueChange={(v) => setRuntime(v as AppRuntime)}
                  className="flex flex-col gap-2"
                >
                  <ChoiceCard htmlFor="rt-expo" selected={runtime === "expo"}>
                    <RadioGroupItem value="expo" id="rt-expo" />
                    <div>
                      <div className="font-medium">Expo</div>
                      <div className="text-sm text-muted-foreground">
                        Expo Router, app.json, fastest path to device via Expo Go.
                      </div>
                    </div>
                  </ChoiceCard>
                  <ChoiceCard htmlFor="rt-cli" selected={runtime === "rn-cli"}>
                    <RadioGroupItem value="rn-cli" id="rt-cli" />
                    <div>
                      <div className="font-medium">React Native CLI</div>
                      <div className="text-sm text-muted-foreground">
                        React Navigation, src/ layout, bootstrap script for android/ + ios/.
                      </div>
                    </div>
                  </ChoiceCard>
                </RadioGroup>
              </div>
            </>
          )}

          {step === 1 && (
            <RadioGroup
              value={template}
              onValueChange={(v) => setTemplate(v as WizardPayload["template"])}
              className="flex flex-col gap-3"
            >
              {(
                [
                  ["blank", "Blank app", "Minimal home screen."],
                  [
                    "todo",
                    "List demo",
                    "Sample task list screen (Zustand optional).",
                  ],
                  [
                    "auth",
                    "Session demo",
                    "Fake sign-in flow — no backend yet.",
                  ],
                ] as const
              ).map(([id, title, desc]) => (
                <ChoiceCard
                  key={id}
                  htmlFor={`tpl-${id}`}
                  selected={template === id}
                >
                  <RadioGroupItem value={id} id={`tpl-${id}`} />
                  <div>
                    <div className="font-medium">{title}</div>
                    <div className="text-sm text-muted-foreground">{desc}</div>
                  </div>
                </ChoiceCard>
              ))}
            </RadioGroup>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <PackageToggle
                id="nav"
                label={
                  runtime === "expo"
                    ? "Navigation (extra Expo Router screen)"
                    : "Navigation (React Navigation stack)"
                }
                checked={features.navigation}
                onCheckedChange={(c) => updateFeature("navigation", !!c)}
              />
              <PackageToggle
                id="zustand"
                label="Zustand"
                checked={features.stateZustand}
                onCheckedChange={(c) => updateFeature("stateZustand", !!c)}
              />
              <PackageToggle
                id="tanstack"
                label="TanStack Query"
                checked={features.tanstackQuery}
                onCheckedChange={(c) => updateFeature("tanstackQuery", !!c)}
              />
              <PackageToggle
                id="axios"
                label="Axios"
                checked={features.axios}
                onCheckedChange={(c) => updateFeature("axios", !!c)}
              />
              <PackageToggle
                id="rhf"
                label="React Hook Form + Zod"
                checked={features.rhfAndZod}
                onCheckedChange={(c) => updateFeature("rhfAndZod", !!c)}
              />
              <PackageToggle
                id="mmkv"
                label="MMKV storage"
                checked={features.mmkv}
                onCheckedChange={(c) => updateFeature("mmkv", !!c)}
              />
              <PackageToggle
                id="i18n"
                label={
                  runtime === "expo"
                    ? "i18next + expo-localization"
                    : "i18next + react-native-localize"
                }
                checked={features.i18n}
                onCheckedChange={(c) => updateFeature("i18n", !!c)}
              />
              <PackageToggle
                id="reanimated"
                label="Reanimated"
                checked={features.reanimated}
                onCheckedChange={(c) => updateFeature("reanimated", !!c)}
              />
              <Separator />
              <div className="grid gap-2">
                <Label>Styling</Label>
                <RadioGroup
                  value={features.styling}
                  onValueChange={(v) =>
                    updateFeature(
                      "styling",
                      v as FeatureSelection["styling"],
                    )
                  }
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="stylesheet" id="st-sheet" />
                    <Label htmlFor="st-sheet">StyleSheet + theme tokens</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="nativewind" id="st-nw" />
                    <Label htmlFor="st-nw">
                      NativeWind (auto-enables Reanimated)
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          )}

          {step === 3 && (
            <RadioGroup
              value={architecture}
              onValueChange={(v) =>
                setArchitecture(v as WizardPayload["architecture"])
              }
              className="flex flex-col gap-3"
            >
              <ChoiceCard
                htmlFor="arch-features"
                selected={architecture === "feature-based"}
              >
                <RadioGroupItem value="feature-based" id="arch-features" />
                <div>
                  <div className="font-medium">Feature-based</div>
                  <div className="text-sm text-muted-foreground">
                    {runtime === "expo"
                      ? "app/ routes + features/<name>/ modules (common in production Expo apps)."
                      : "src/features/<name>/ with screens, store, and components colocated."}
                  </div>
                </div>
              </ChoiceCard>
              <ChoiceCard
                htmlFor="arch-atomic"
                selected={architecture === "atomic"}
              >
                <RadioGroupItem value="atomic" id="arch-atomic" />
                <div>
                  <div className="font-medium">Atomic design</div>
                  <div className="text-sm text-muted-foreground">
                    {runtime === "expo"
                      ? "components/atoms|molecules|organisms/ + screens/ + thin app/ routes."
                      : "src/screens/ + atomic component tiers under src/components/."}
                  </div>
                </div>
              </ChoiceCard>
              <ChoiceCard
                htmlFor="arch-mvc"
                selected={architecture === "mvc"}
              >
                <RadioGroupItem value="mvc" id="arch-mvc" />
                <div>
                  <div className="font-medium">MVC</div>
                  <div className="text-sm text-muted-foreground">
                    {runtime === "expo"
                      ? "models/, controllers/, views/ + app/ entry routes."
                      : "src/models/, src/controllers/, src/views/ — classic separation."}
                  </div>
                </div>
              </ChoiceCard>
            </RadioGroup>
          )}

          {step === 4 && (
            <div className="flex flex-col gap-4 text-sm">
              <div>
                <div className="font-semibold">Sanitized folder / npm name</div>
                <code className="squircle inline-block bg-surface-sunken px-2.5 py-1 font-mono text-xs">
                  {normalized.slug}
                </code>
              </div>
              <div>
                <div className="font-semibold">Install & run</div>
                <InstallSnippetBlock
                  className="relative mt-1"
                  snippet={preview.installSnippet}
                />
              </div>
            </div>
          )}

          {step === 5 && (
            <p className="text-sm text-muted-foreground">
              If your browser did not save the ZIP, go back one step and generate
              again.
            </p>
          )}

          {err ? (
            <p className="text-sm text-destructive" role="alert">
              {err}
            </p>
          ) : null}
        </CardContent>
        <CardFooter className="flex flex-wrap justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={step === 0 || busy}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Back
          </Button>
          {step < 4 ? (
            <Button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Next
            </Button>
          ) : step === 4 ? (
            <Button type="button" disabled={busy} onClick={() => void downloadZip()}>
              {busy ? "Building…" : "Download ZIP"}
            </Button>
          ) : (
            <Button type="button" variant="secondary" onClick={() => setStep(0)}>
              Start over
            </Button>
          )}
        </CardFooter>
      </Card>

      <aside className="animate-rise-delay-2 min-w-0 lg:sticky lg:top-20 lg:self-start">
        <ProjectPreview config={normalized} />
      </aside>
      </div>
    </div>
  );
}

function PackageToggle(props: {
  id: string;
  label: string;
  checked: boolean;
  onCheckedChange: (c: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <Checkbox
        id={props.id}
        checked={props.checked}
        onCheckedChange={(v) => props.onCheckedChange(v === true)}
      />
      <Label htmlFor={props.id} className="font-normal">
        {props.label}
      </Label>
    </div>
  );
}
