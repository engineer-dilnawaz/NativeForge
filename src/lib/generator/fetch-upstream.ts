import type { ManifestEntry } from "./template-manifest";

const cache = new Map<string, string>();

const MAX_BYTES = 64_000;

export async function fetchManifestEntry(
  entry: ManifestEntry,
  fallback: string,
): Promise<{ path: string; content: string; source: "upstream" | "fallback" }> {
  const cacheKey = `${entry.id}:${entry.rev}`;
  const cached = cache.get(cacheKey);
  if (cached !== undefined) {
    return { path: entry.targetPath, content: cached, source: "upstream" };
  }

  try {
    const res = await fetch(entry.url, {
      headers: { Accept: "text/plain, application/yaml" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (text.length > MAX_BYTES) throw new Error("Response too large");
    cache.set(cacheKey, text);
    return { path: entry.targetPath, content: text, source: "upstream" };
  } catch {
    return { path: entry.targetPath, content: fallback, source: "fallback" };
  }
}

export async function fetchManifestFiles(
  entries: ManifestEntry[],
  fallbacks: Record<string, string>,
): Promise<Array<{ path: string; content: string }>> {
  const out: Array<{ path: string; content: string }> = [];
  for (const entry of entries) {
    const fb = fallbacks[entry.id] ?? "";
    const result = await fetchManifestEntry(entry, fb);
    out.push({ path: result.path, content: result.content });
  }
  return out;
}
