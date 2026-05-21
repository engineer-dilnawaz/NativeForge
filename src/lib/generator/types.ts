export type PackageManager = "npm" | "yarn" | "pnpm";

export type AppRuntime = "expo" | "rn-cli";

export type TemplateId = "blank" | "todo" | "auth" | "tabs";

export type ArchitectureId = "feature-based" | "atomic" | "mvc";

export type StylingChoice = "nativewind" | "stylesheet";

export interface FeatureSelection {
  navigation: boolean;
  stateZustand: boolean;
  tanstackQuery: boolean;
  axios: boolean;
  rhfAndZod: boolean;
  mmkv: boolean;
  i18n: boolean;
  reanimated: boolean;
  styling: StylingChoice;
  devToolkit: boolean;
  secureStore: boolean;
  flashList: boolean;
  envValidation: boolean;
}

export interface WizardPayload {
  projectName: string;
  displayName?: string;
  iosBundleId?: string;
  androidPackage?: string;
  packageManager: PackageManager;
  runtime: AppRuntime;
  template: TemplateId;
  architecture: ArchitectureId;
  features: FeatureSelection;
}

export interface GenerationConfig extends WizardPayload {
  slug: string;
}
