import type { WizardPayload } from "@/lib/generator/types";
import { normalizeFeatures } from "@/lib/generator/normalize";

export const RECENT_CONFIGS_KEY = "nativeforge-recent-configs";
const MAX_RECENT = 5;

export type RecentConfigEntry = {
  savedAt: string;
  label: string;
  payload: WizardPayload;
};

export function loadRecentConfigs(): RecentConfigEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_CONFIGS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as RecentConfigEntry[];
    return Array.isArray(list) ? list.slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

export function pushRecentConfig(payload: WizardPayload): void {
  if (typeof window === "undefined") return;
  const normalized: WizardPayload = {
    ...payload,
    features: normalizeFeatures(payload.features),
  };
  const entry: RecentConfigEntry = {
    savedAt: new Date().toISOString(),
    label: normalized.projectName,
    payload: normalized,
  };
  const prev = loadRecentConfigs().filter(
    (e) => e.payload.projectName !== normalized.projectName,
  );
  const next = [entry, ...prev].slice(0, MAX_RECENT);
  try {
    localStorage.setItem(RECENT_CONFIGS_KEY, JSON.stringify(next));
  } catch {
    /* quota */
  }
}
