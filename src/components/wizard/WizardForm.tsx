"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup } from "@/components/ui/radio-group";
import { ArchitectureDiagram } from "@/components/wizard/ArchitectureDiagram";
import { CompatibilityHints } from "@/components/wizard/CompatibilityHints";
import { ConfigActions } from "@/components/wizard/ConfigActions";
import { InstallSnippetBlock } from "@/components/wizard/InstallSnippetBlock";
import { OptionTile } from "@/components/wizard/OptionTile";
import { PackageBento } from "@/components/wizard/PackageBento";
import { PostDownloadChecklist } from "@/components/wizard/PostDownloadChecklist";
import { ProjectPreview } from "@/components/wizard/ProjectPreview";
import { RecentConfigs } from "@/components/wizard/RecentConfigs";
import { SelectionHint } from "@/components/wizard/SelectionHint";
import { WizardTimeline } from "@/components/wizard/WizardTimeline";
import type {
  AppRuntime,
  ArchitectureId,
  FeatureSelection,
  PackageManager,
  TemplateId,
  WizardPayload,
} from "@/lib/generator";
import { trackClientEvent } from "@/lib/analytics/track-client";
import { analyticsSessionHeaders } from "@/lib/analytics/session";
import {
  getProjectPreview,
  normalizePayload,
  wizardPayloadSchema,
} from "@/lib/generator";
import { defaultBundleIds } from "@/lib/generator/normalize";
import {
  CONFIG_QUERY_PARAM,
  decodeConfigFromUrl,
} from "@/lib/wizard/config-share";
import { getCompatibilityWarnings } from "@/lib/wizard/compatibility";
import { clearWizardDraft, saveWizardDraft } from "@/lib/wizard/draft-storage";
import {
  loadRecentConfigs,
  pushRecentConfig,
} from "@/lib/wizard/recent-configs";
import { useHydratedWizardStorage } from "@/lib/wizard/use-hydrated-storage";
import {
  ARCHITECTURE_OPTIONS,
  PACKAGE_MANAGER_OPTIONS,
  RUNTIME_OPTIONS,
  STEP_DESCRIPTIONS,
  TEMPLATE_OPTIONS,
  WIZARD_STEPS,
  getArchitectureConsequence,
} from "@/lib/wizard/wizard-options";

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
    devToolkit: false,
    secureStore: false,
    flashList: false,
    envValidation: false,
  };
}

function applyPayload(
  p: WizardPayload,
  setters: {
    setProjectName: (v: string) => void;
    setRuntime: (v: AppRuntime) => void;
    setPackageManager: (v: PackageManager) => void;
    setTemplate: (v: TemplateId) => void;
    setArchitecture: (v: ArchitectureId) => void;
    setFeatures: (v: FeatureSelection) => void;
    setIosBundleId: (v: string) => void;
    setAndroidPackage: (v: string) => void;
  },
) {
  setters.setProjectName(p.projectName);
  setters.setRuntime(p.runtime);
  setters.setPackageManager(p.packageManager);
  setters.setTemplate(p.template);
  setters.setArchitecture(p.architecture);
  setters.setFeatures(p.features);
  const ids = defaultBundleIds(
    p.projectName.trim().toLowerCase().replace(/\s+/g, "-"),
  );
  setters.setIosBundleId(p.iosBundleId ?? ids.iosBundleId);
  setters.setAndroidPackage(p.androidPackage ?? ids.androidPackage);
}

export function WizardForm() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const {
    draftBanner,
    setDraftBanner,
    recent,
    setRecent,
    ready: storageReady,
  } = useHydratedWizardStorage();
  const configCardRef = useRef<HTMLDivElement>(null);
  const skipScrollOnMount = useRef(true);
  const hydratedUrl = useRef(false);

  const [projectName, setProjectName] = useState("My App");
  const [runtime, setRuntime] = useState<AppRuntime>("expo");
  const [packageManager, setPackageManager] =
    useState<WizardPayload["packageManager"]>("npm");
  const [template, setTemplate] = useState<TemplateId>("blank");
  const [architecture, setArchitecture] =
    useState<ArchitectureId>("feature-based");
  const [features, setFeatures] = useState<FeatureSelection>(defaultFeatures());
  const [iosBundleId, setIosBundleId] = useState("");
  const [androidPackage, setAndroidPackage] = useState("");

  const setters = useMemo(
    () => ({
      setProjectName,
      setRuntime,
      setPackageManager,
      setTemplate,
      setArchitecture,
      setFeatures,
      setIosBundleId,
      setAndroidPackage,
    }),
    [],
  );

  const payload = useMemo(() => {
    const p: WizardPayload = {
      projectName,
      runtime,
      packageManager,
      template,
      architecture,
      features,
      iosBundleId: iosBundleId || undefined,
      androidPackage: androidPackage || undefined,
    };
    return p;
  }, [
    projectName,
    runtime,
    packageManager,
    template,
    architecture,
    features,
    iosBundleId,
    androidPackage,
  ]);

  const normalized = useMemo(() => normalizePayload(payload), [payload]);
  const preview = useMemo(() => getProjectPreview(normalized), [normalized]);
  const compatibilityWarnings = useMemo(
    () => getCompatibilityWarnings(payload),
    [payload],
  );

  const restorePayload = useCallback(
    (p: WizardPayload) => {
      applyPayload(p, setters);
      void trackClientEvent("config_restored", { path: "/wizard" });
    },
    [setters],
  );

  useEffect(() => {
    if (hydratedUrl.current) return;
    const encoded = searchParams.get(CONFIG_QUERY_PARAM);
    if (encoded) {
      const fromUrl = decodeConfigFromUrl(encoded);
      if (fromUrl) {
        restorePayload(fromUrl);
        setDraftBanner(null);
        hydratedUrl.current = true;
      }
    }
  }, [searchParams, restorePayload, setDraftBanner]);

  useEffect(() => {
    const parsed = wizardPayloadSchema.safeParse(payload);
    if (parsed.success) saveWizardDraft(parsed.data);
  }, [payload]);

  useEffect(() => {
    if (skipScrollOnMount.current) {
      skipScrollOnMount.current = false;
      return;
    }
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const scroll = () => {
      configCardRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    };
    requestAnimationFrame(scroll);
  }, [step]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.key === "ArrowLeft" && step > 0 && !busy) {
        e.preventDefault();
        setStep((s) => Math.max(0, s - 1));
      }
      if (e.key === "ArrowRight" && step < 4 && !busy) {
        e.preventDefault();
        setStep((s) => Math.min(WIZARD_STEPS.length - 1, s + 1));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step, busy]);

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

      const config = normalizePayload(parsed.data);
      void trackClientEvent("project_generate", {
        path: "/wizard",
        metadata: {
          slug: config.slug,
          runtime: config.runtime,
          template: config.template,
          architecture: config.architecture,
          package_manager: config.packageManager,
          dev_toolkit: config.features.devToolkit,
        },
      });

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...analyticsSessionHeaders(),
        },
        body: JSON.stringify(parsed.data),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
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
      pushRecentConfig(parsed.data);
      setRecent(loadRecentConfigs());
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

  const templateIds = (["blank", "todo", "auth", "tabs"] as const).filter(
    (id) => id !== "tabs" || runtime === "expo",
  );

  return (
    <div className="wizard-studio mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
      <header className="animate-rise shrink-0">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Project generator
        </h1>
      </header>

      {storageReady && draftBanner ? (
        <div className="squircle-lg flex flex-wrap items-center justify-between gap-3 border border-border bg-surface-sunken px-4 py-3 text-sm">
          <span>Resume your last configuration?</span>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                restorePayload(draftBanner);
                setDraftBanner(null);
              }}
            >
              Resume
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                clearWizardDraft();
                setDraftBanner(null);
              }}
            >
              Start fresh
            </Button>
          </div>
        </div>
      ) : null}

      {storageReady ? (
        <RecentConfigs
          entries={recent}
          onRestore={(p) => {
            restorePayload(p);
            setDraftBanner(null);
          }}
        />
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row lg:gap-10">
        <aside className="hidden shrink-0 lg:block lg:w-40 xl:w-44">
          <WizardTimeline currentStep={step} busy={busy} onGoToStep={setStep} />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <p className="font-mono text-xs text-muted-foreground lg:hidden">
            Step {step + 1}/{WIZARD_STEPS.length} — {WIZARD_STEPS[step]}
          </p>

          <CompatibilityHints warnings={compatibilityWarnings} />

          <div ref={configCardRef} className="scroll-mt-24 min-w-0">
            <Card className="animate-rise-delay-1 min-w-0">
              <CardHeader>
                <CardTitle className="font-display">
                  {WIZARD_STEPS[step]}
                </CardTitle>
                <CardDescription>{STEP_DESCRIPTIONS[step]}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div key={step} className="animate-step-in flex flex-col gap-6">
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

                      <div className="grid gap-2 sm:grid-cols-2">
                        <div className="grid gap-2">
                          <Label htmlFor="ios-bundle">iOS bundle ID</Label>
                          <Input
                            id="ios-bundle"
                            value={iosBundleId}
                            onChange={(e) => setIosBundleId(e.target.value)}
                            placeholder={normalized.iosBundleId}
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="android-pkg">Android package</Label>
                          <Input
                            id="android-pkg"
                            value={androidPackage}
                            onChange={(e) => setAndroidPackage(e.target.value)}
                            placeholder={normalized.androidPackage}
                          />
                        </div>
                      </div>

                      <div className="grid gap-2">
                        <Label>Package manager</Label>
                        <RadioGroup
                          value={packageManager}
                          onValueChange={(v) =>
                            setPackageManager(v as PackageManager)
                          }
                          className="grid gap-2 sm:grid-cols-3"
                        >
                          {(["npm", "yarn", "pnpm"] as const).map((pm) => {
                            const opt = PACKAGE_MANAGER_OPTIONS[pm];
                            return (
                              <OptionTile
                                key={pm}
                                htmlFor={`pm-${pm}`}
                                value={pm}
                                selected={packageManager === pm}
                                title={opt.label}
                                bullets={[opt.hint]}
                                compact
                              />
                            );
                          })}
                        </RadioGroup>
                      </div>

                      <div className="grid gap-2">
                        <Label>Project type</Label>
                        <RadioGroup
                          value={runtime}
                          onValueChange={(v) => {
                            const rt = v as AppRuntime;
                            setRuntime(rt);
                            if (rt !== "expo" && template === "tabs") {
                              setTemplate("blank");
                            }
                          }}
                          className="grid gap-3 sm:grid-cols-2"
                        >
                          {(["expo", "rn-cli"] as const).map((rt) => {
                            const opt = RUNTIME_OPTIONS[rt];
                            return (
                              <OptionTile
                                key={rt}
                                htmlFor={`rt-${rt}`}
                                value={rt}
                                selected={runtime === rt}
                                title={opt.title}
                                bullets={opt.bullets}
                                icon={opt.icon}
                              />
                            );
                          })}
                        </RadioGroup>
                        <SelectionHint
                          text={RUNTIME_OPTIONS[runtime].consequence}
                        />
                      </div>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <RadioGroup
                        value={template}
                        onValueChange={(v) => setTemplate(v as TemplateId)}
                        className="flex flex-col gap-3"
                      >
                        {templateIds.map((id) => {
                          const opt = TEMPLATE_OPTIONS[id];
                          return (
                            <OptionTile
                              key={id}
                              htmlFor={`tpl-${id}`}
                              value={id}
                              selected={template === id}
                              title={opt.title}
                              bullets={opt.bullets}
                              icon={opt.icon}
                            />
                          );
                        })}
                      </RadioGroup>
                      <SelectionHint
                        text={TEMPLATE_OPTIONS[template].consequence}
                      />
                    </>
                  )}

                  {step === 2 && (
                    <PackageBento
                      runtime={runtime}
                      features={features}
                      onFeaturesChange={setFeatures}
                      onFeatureToggle={updateFeature}
                    />
                  )}

                  {step === 3 && (
                    <>
                      <RadioGroup
                        value={architecture}
                        onValueChange={(v) =>
                          setArchitecture(v as ArchitectureId)
                        }
                        className="flex flex-col gap-3"
                      >
                        {(["feature-based", "atomic", "mvc"] as const).map(
                          (id) => {
                            const opt = ARCHITECTURE_OPTIONS[id];
                            return (
                              <OptionTile
                                key={id}
                                htmlFor={`arch-${id}`}
                                value={id}
                                selected={architecture === id}
                                title={opt.title}
                                bullets={opt.bullets}
                                icon={opt.icon}
                                footer={
                                  <ArchitectureDiagram
                                    architecture={id}
                                    runtime={runtime}
                                    selected={architecture === id}
                                  />
                                }
                              />
                            );
                          },
                        )}
                      </RadioGroup>
                      <SelectionHint
                        text={getArchitectureConsequence(architecture, runtime)}
                      />
                    </>
                  )}

                  {step === 4 && (
                    <div className="flex flex-col gap-4 text-sm">
                      <div>
                        <div className="font-semibold">
                          Sanitized folder / npm name
                        </div>
                        <code className="squircle mt-1 inline-block bg-surface-sunken px-2.5 py-1 font-mono text-xs">
                          {normalized.slug}
                        </code>
                      </div>
                      <div>
                        <div className="mb-2 font-semibold">Share & export</div>
                        <ConfigActions
                          payload={payload}
                          onImport={restorePayload}
                        />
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
                    <PostDownloadChecklist config={normalized} />
                  )}

                  {err ? (
                    <p
                      className="animate-fade-in text-sm text-destructive"
                      role="alert"
                    >
                      {err}
                    </p>
                  ) : null}
                </div>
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
                    onClick={() =>
                      setStep((s) => Math.min(WIZARD_STEPS.length - 1, s + 1))
                    }
                  >
                    Next
                  </Button>
                ) : step === 4 ? (
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => void downloadZip()}
                  >
                    {busy ? "Building…" : "Download ZIP"}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setStep(0)}
                  >
                    Start over
                  </Button>
                )}
              </CardFooter>
            </Card>
          </div>

          <ProjectPreview config={normalized} stepKey={step} />
        </div>
      </div>
    </div>
  );
}
