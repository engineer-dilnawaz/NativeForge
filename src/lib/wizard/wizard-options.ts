import type { LucideIcon } from "lucide-react";
import {
  Box,
  Database,
  FileCode2,
  FormInput,
  Globe,
  LayoutGrid,
  LayoutTemplate,
  ListTodo,
  Palette,
  Settings2,
  Shield,
  Smartphone,
  Sparkles,
  Terminal,
  Wind,
  Zap,
} from "lucide-react";

import type {
  AppRuntime,
  ArchitectureId,
  FeatureSelection,
  PackageManager,
  StylingChoice,
  TemplateId,
} from "@/lib/generator/types";

export const WIZARD_STEPS = [
  "Basics",
  "Template",
  "Packages",
  "Architecture",
  "Review",
  "Download",
] as const;

export type WizardStepId = (typeof WIZARD_STEPS)[number];

export const WIZARD_MILESTONES = [
  {
    id: "setup",
    label: "Setup",
    subtitle: "Name, runtime, package manager",
    stepIndices: [0],
  },
  {
    id: "stack",
    label: "Stack",
    subtitle: "Screens, dependencies, styling",
    stepIndices: [1, 2],
  },
  {
    id: "structure",
    label: "Structure",
    subtitle: "Folder philosophy",
    stepIndices: [3],
  },
  {
    id: "ship",
    label: "Ship",
    subtitle: "Verify and ZIP",
    stepIndices: [4, 5],
  },
] as const;

export function getMilestoneForStep(stepIndex: number) {
  for (const m of WIZARD_MILESTONES) {
    if (m.stepIndices.some((i) => i === stepIndex)) return m;
  }
  return WIZARD_MILESTONES[0];
}

export type OptionMeta = {
  title: string;
  bullets: string[];
  consequence: string;
  icon: LucideIcon;
};

export const RUNTIME_OPTIONS: Record<AppRuntime, OptionMeta> = {
  expo: {
    title: "Expo",
    icon: Smartphone,
    bullets: [
      "Expo Router file-based routes",
      "app.json + EAS-ready config",
      "Fastest path to device via Expo Go",
    ],
    consequence: "Includes app/, app.json, assets/, and Expo Router layout",
  },
  "rn-cli": {
    title: "React Native CLI",
    icon: Terminal,
    bullets: [
      "React Navigation stack",
      "src/ layout with bootstrap script",
      "Full native android/ + ios/ folders",
    ],
    consequence:
      "Includes src/, scripts/bootstrap-native.sh, and Metro config",
  },
};

export const TEMPLATE_OPTIONS: Record<TemplateId, OptionMeta> = {
  blank: {
    title: "Blank app",
    icon: LayoutTemplate,
    bullets: [
      "Minimal home screen only",
      "No sample business logic",
      "Fastest starting point",
    ],
    consequence: "Single home route and minimal screen scaffold",
  },
  todo: {
    title: "List demo",
    icon: ListTodo,
    bullets: [
      "Sample task list screen",
      "Optional Zustand store wiring",
      "Good for testing navigation",
    ],
    consequence: "Adds tasks screen, store, and list UI components",
  },
  auth: {
    title: "Session demo",
    icon: Shield,
    bullets: [
      "Fake sign-in flow",
      "No backend required",
      "Session state placeholder",
    ],
    consequence: "Adds auth screens and session context scaffold",
  },
  tabs: {
    title: "Tab shell",
    icon: LayoutGrid,
    bullets: [
      "Expo Router (tabs) layout",
      "Home + Explore tabs",
      "Production-style navigation",
    ],
    consequence: "Adds app/(tabs)/ with tab navigator (Expo only)",
  },
};

export const ARCHITECTURE_OPTIONS: Record<
  ArchitectureId,
  Omit<OptionMeta, "consequence"> & {
    consequenceExpo: string;
    consequenceCli: string;
  }
> = {
  "feature-based": {
    title: "Feature-based",
    icon: Box,
    bullets: [
      "Colocated screens, store, components",
      "Scales with product modules",
      "Common in production apps",
    ],
    consequenceExpo: "app/ routes + features/<name>/ modules",
    consequenceCli: "src/features/<name>/ with colocated modules",
  },
  atomic: {
    title: "Atomic design",
    icon: Sparkles,
    bullets: [
      "atoms → molecules → organisms",
      "Thin route files",
      "Design-system friendly",
    ],
    consequenceExpo: "components/atoms|molecules|organisms/ + screens/",
    consequenceCli: "src/screens/ + atomic tiers under src/components/",
  },
  mvc: {
    title: "MVC",
    icon: FileCode2,
    bullets: [
      "models/, controllers/, views/",
      "Classic separation of concerns",
      "Familiar to backend devs",
    ],
    consequenceExpo: "models/, controllers/, views/ + app/ entry routes",
    consequenceCli: "src/models/, src/controllers/, src/views/",
  },
};

export function getArchitectureConsequence(
  arch: ArchitectureId,
  runtime: AppRuntime,
): string {
  const opt = ARCHITECTURE_OPTIONS[arch];
  return runtime === "expo" ? opt.consequenceExpo : opt.consequenceCli;
}

export const STYLING_OPTIONS: Record<StylingChoice, OptionMeta> = {
  stylesheet: {
    title: "StyleSheet + tokens",
    icon: Palette,
    bullets: [
      "Theme tokens in src/theme",
      "No extra build plugins",
      "Works everywhere out of the box",
    ],
    consequence: "Theme files and StyleSheet-based components",
  },
  nativewind: {
    title: "NativeWind",
    icon: Wind,
    bullets: [
      "Tailwind-style className",
      "Auto-enables Reanimated",
      "Requires babel + tailwind config",
    ],
    consequence: "Adds tailwind.config, global.css, and Reanimated",
  },
};

export const PACKAGE_MANAGER_OPTIONS: Record<
  PackageManager,
  { label: string; hint: string }
> = {
  npm: { label: "npm", hint: "Default, widest compatibility" },
  yarn: { label: "yarn", hint: "Classic or Berry lockfile" },
  pnpm: { label: "pnpm", hint: "Fast, disk-efficient installs" },
};

export type PackageFeatureKey = keyof Omit<FeatureSelection, "styling">;

export type PackageTileMeta = {
  key: PackageFeatureKey;
  label: string;
  shortLabel: string;
  category: "navigation" | "data" | "forms" | "ui" | "i18n";
  icon: LucideIcon;
  consequence: string;
  wide?: boolean;
  navLabelExpo?: string;
  navLabelCli?: string;
};

export const PACKAGE_TILES: PackageTileMeta[] = [
  {
    key: "navigation",
    label: "Navigation",
    shortLabel: "Nav",
    category: "navigation",
    icon: Zap,
    wide: true,
    navLabelExpo: "Extra Expo Router screen",
    navLabelCli: "React Navigation stack",
    consequence: "Adds stack/tabs navigator and extra routes",
  },
  {
    key: "stateZustand",
    label: "Zustand",
    shortLabel: "Zustand",
    category: "data",
    icon: Database,
    consequence: "Adds store modules and provider wiring",
  },
  {
    key: "tanstackQuery",
    label: "TanStack Query",
    shortLabel: "Query",
    category: "data",
    icon: Database,
    consequence: "Adds queryClient and API hooks scaffold",
  },
  {
    key: "axios",
    label: "Axios",
    shortLabel: "Axios",
    category: "data",
    icon: Database,
    consequence: "Adds HTTP client instance and types",
  },
  {
    key: "mmkv",
    label: "MMKV storage",
    shortLabel: "MMKV",
    category: "data",
    icon: Database,
    consequence: "Adds fast key-value storage helper",
  },
  {
    key: "rhfAndZod",
    label: "React Hook Form + Zod",
    shortLabel: "Forms",
    category: "forms",
    icon: FormInput,
    consequence: "Adds form schemas and validation helpers",
  },
  {
    key: "reanimated",
    label: "Reanimated",
    shortLabel: "Motion",
    category: "ui",
    icon: Sparkles,
    consequence: "Adds Reanimated babel plugin config",
  },
  {
    key: "i18n",
    label: "i18next",
    shortLabel: "i18n",
    category: "i18n",
    icon: Globe,
    consequence: "Adds locales/, i18n config, and provider",
  },
  {
    key: "devToolkit",
    label: "Dev toolkit",
    shortLabel: "Toolkit",
    category: "ui",
    icon: Settings2,
    wide: true,
    consequence: "CI workflow, Jest sample, VS Code settings, AGENTS.md",
  },
  {
    key: "secureStore",
    label: "SecureStore",
    shortLabel: "Secure",
    category: "data",
    icon: Shield,
    consequence: "expo-secure-store helper for auth tokens (Expo)",
  },
  {
    key: "flashList",
    label: "FlashList",
    shortLabel: "Lists",
    category: "ui",
    icon: Zap,
    consequence: "@shopify/flash-list for performant lists",
  },
  {
    key: "envValidation",
    label: "Env validation",
    shortLabel: "Env",
    category: "forms",
    icon: FormInput,
    consequence: "Zod-validated EXPO_PUBLIC_* env in lib/env.ts",
  },
];

export const PACKAGE_PRESETS = {
  starter: {
    id: "starter",
    label: "Starter",
    description: "Nav + Zustand + StyleSheet",
    features: {
      navigation: true,
      stateZustand: true,
      tanstackQuery: false,
      axios: false,
      rhfAndZod: false,
      mmkv: false,
      i18n: false,
      reanimated: false,
      styling: "stylesheet" as StylingChoice,
      devToolkit: false,
      secureStore: false,
      flashList: false,
      envValidation: false,
    },
  },
  production: {
    id: "production",
    label: "Production",
    description: "Full stack for real apps",
    features: {
      navigation: true,
      stateZustand: true,
      tanstackQuery: true,
      axios: true,
      rhfAndZod: true,
      mmkv: false,
      i18n: true,
      reanimated: false,
      styling: "stylesheet" as StylingChoice,
      devToolkit: true,
      secureStore: false,
      flashList: true,
      envValidation: true,
    },
  },
  minimal: {
    id: "minimal",
    label: "Minimal",
    description: "Bare essentials only",
    features: {
      navigation: false,
      stateZustand: false,
      tanstackQuery: false,
      axios: false,
      rhfAndZod: false,
      mmkv: false,
      i18n: false,
      reanimated: false,
      styling: "stylesheet" as StylingChoice,
      devToolkit: false,
      secureStore: false,
      flashList: false,
      envValidation: false,
    },
  },
} as const;

export type PackagePresetId = keyof typeof PACKAGE_PRESETS;

export function featuresMatchPreset(
  features: FeatureSelection,
  presetId: PackagePresetId,
): boolean {
  const preset = PACKAGE_PRESETS[presetId].features;
  const keys = Object.keys(preset) as (keyof FeatureSelection)[];
  return keys.every((k) => features[k] === preset[k]);
}

export function detectActivePreset(
  features: FeatureSelection,
): PackagePresetId | "custom" {
  for (const id of Object.keys(PACKAGE_PRESETS) as PackagePresetId[]) {
    if (featuresMatchPreset(features, id)) return id;
  }
  return "custom";
}

export const STEP_DESCRIPTIONS: Record<number, string> = {
  0: "Name your project, pick a runtime, and choose a package manager.",
  1: "Start from a blank shell or a demo screen to explore the structure.",
  2: "Toggle packages and styling — the preview updates live.",
  3: "Choose how folders and modules are organized in the ZIP.",
  4: "Review the slug, install command, and file tree before download.",
  5: "Follow the checklist to run your app in the first 15 minutes.",
};
