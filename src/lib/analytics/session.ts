const STORAGE_KEY = "nf_analytics_session";

/** Anonymous visitor id (persists in localStorage). */
export function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "";
  try {
    let id = localStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function analyticsSessionHeaders(): HeadersInit {
  const sessionId = getOrCreateSessionId();
  if (!sessionId) return {};
  return { "x-analytics-session": sessionId };
}
