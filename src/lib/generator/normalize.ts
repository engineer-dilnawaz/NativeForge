import type { WizardPayload } from "./types";
import type { GenerationConfig } from "./types";
import type { FeatureSelection } from "./types";

const SLUG_RE = /[^a-z0-9-]/g;

/**
 * Mirrors npm/package folder naming constraints closely enough for Expo.
 */
export function slugifyProjectName(raw: string): string {
  const lowered = raw.trim().toLowerCase().replace(/\s+/g, "-");
  const slug = lowered.replace(SLUG_RE, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (!slug) return "nativeforge-app";
  if (/^\d/.test(slug)) return `app-${slug}`;
  return slug.slice(0, 214);
}

function normalizeArchitecture(
  arch: WizardPayload["architecture"] | "simple",
): GenerationConfig["architecture"] {
  if (arch === "simple") return "mvc";
  if (arch === "feature-based" || arch === "atomic" || arch === "mvc") return arch;
  return "mvc";
}

export function defaultBundleIds(slug: string): {
  iosBundleId: string;
  androidPackage: string;
} {
  const sanitized = slug.replace(/[^a-z0-9]/gi, "").toLowerCase() || "app";
  return {
    iosBundleId: `com.nativeforge.${sanitized}`,
    androidPackage: `com.nativeforge.${sanitized}`,
  };
}

export function normalizeFeatures(raw: FeatureSelection): FeatureSelection {
  return {
    navigation: raw.navigation ?? true,
    stateZustand: raw.stateZustand ?? false,
    tanstackQuery: raw.tanstackQuery ?? false,
    axios: raw.axios ?? false,
    rhfAndZod: raw.rhfAndZod ?? false,
    mmkv: raw.mmkv ?? false,
    i18n: raw.i18n ?? false,
    reanimated: raw.reanimated ?? false,
    styling: raw.styling ?? "stylesheet",
    devToolkit: raw.devToolkit ?? false,
    secureStore: raw.secureStore ?? false,
    flashList: raw.flashList ?? false,
    envValidation: raw.envValidation ?? false,
  };
}

export function normalizePayload(payload: WizardPayload): GenerationConfig {
  const architecture = normalizeArchitecture(
    payload.architecture as WizardPayload["architecture"] | "simple",
  );
  const slug = slugifyProjectName(payload.projectName);
  const defaults = defaultBundleIds(slug);
  return {
    ...payload,
    architecture,
    slug,
    displayName: payload.displayName?.trim() || payload.projectName.trim(),
    iosBundleId: payload.iosBundleId?.trim() || defaults.iosBundleId,
    androidPackage: payload.androidPackage?.trim() || defaults.androidPackage,
    features: normalizeFeatures(payload.features),
  };
}
