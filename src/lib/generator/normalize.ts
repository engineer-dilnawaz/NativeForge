import type { WizardPayload } from "./types";
import type { GenerationConfig } from "./types";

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

export function normalizePayload(payload: WizardPayload): GenerationConfig {
  const architecture = normalizeArchitecture(
    payload.architecture as WizardPayload["architecture"] | "simple",
  );
  return {
    ...payload,
    architecture,
    slug: slugifyProjectName(payload.projectName),
    displayName: payload.displayName?.trim() || payload.projectName.trim(),
  };
}
