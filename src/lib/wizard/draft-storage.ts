import type { WizardPayload } from "@/lib/generator/types";
import { normalizeFeatures } from "@/lib/generator/normalize";

export const WIZARD_DRAFT_STORAGE_KEY = "nativeforge-wizard-draft";

export function saveWizardDraft(payload: WizardPayload): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      WIZARD_DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...payload,
        features: normalizeFeatures(payload.features),
      }),
    );
  } catch {
    /* quota */
  }
}

export function loadWizardDraft(): WizardPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(WIZARD_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WizardPayload;
    if (!parsed?.projectName || !parsed?.features) return null;
    return {
      ...parsed,
      features: normalizeFeatures(parsed.features),
    };
  } catch {
    return null;
  }
}

export function clearWizardDraft(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(WIZARD_DRAFT_STORAGE_KEY);
}
