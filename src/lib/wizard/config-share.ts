import LZString from "lz-string";

import { wizardPayloadSchema } from "@/lib/generator/schema";
import type { WizardPayload } from "@/lib/generator/types";
import { normalizeFeatures } from "@/lib/generator/normalize";

export const CONFIG_QUERY_PARAM = "c";
const MAX_ENCODED_LENGTH = 1800;

export function encodeConfigToUrl(payload: WizardPayload): string | null {
  const normalized: WizardPayload = {
    ...payload,
    features: normalizeFeatures(payload.features),
  };
  const parsed = wizardPayloadSchema.safeParse(normalized);
  if (!parsed.success) return null;
  const compressed = LZString.compressToEncodedURIComponent(
    JSON.stringify(parsed.data),
  );
  if (compressed.length > MAX_ENCODED_LENGTH) return null;
  return compressed;
}

export function decodeConfigFromUrl(encoded: string): WizardPayload | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const raw = JSON.parse(json) as unknown;
    const parsed = wizardPayloadSchema.safeParse(raw);
    if (!parsed.success) return null;
    return {
      ...parsed.data,
      features: normalizeFeatures(parsed.data.features),
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(payload: WizardPayload, origin?: string): string | null {
  const encoded = encodeConfigToUrl(payload);
  if (!encoded) return null;
  const base =
    origin ?? (typeof window !== "undefined" ? window.location.origin : "");
  return `${base}/wizard?${CONFIG_QUERY_PARAM}=${encoded}`;
}

export function downloadConfigJson(payload: WizardPayload): void {
  const parsed = wizardPayloadSchema.safeParse({
    ...payload,
    features: normalizeFeatures(payload.features),
  });
  if (!parsed.success) return;
  const blob = new Blob([JSON.stringify(parsed.data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "nativeforge.config.json";
  a.click();
  URL.revokeObjectURL(url);
}

export async function importConfigJsonFile(
  file: File,
): Promise<WizardPayload | null> {
  try {
    const text = await file.text();
    const raw = JSON.parse(text) as unknown;
    const parsed = wizardPayloadSchema.safeParse(raw);
    if (!parsed.success) return null;
    return {
      ...parsed.data,
      features: normalizeFeatures(parsed.data.features),
    };
  } catch {
    return null;
  }
}
