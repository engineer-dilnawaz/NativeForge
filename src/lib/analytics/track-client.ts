"use client";

import { getOrCreateSessionId } from "./session";
import type { AnalyticsEventType } from "./types";

export async function trackClientEvent(
  eventType: AnalyticsEventType,
  options?: { path?: string; metadata?: Record<string, unknown> },
): Promise<void> {
  const sessionId = getOrCreateSessionId();
  if (!sessionId) return;

  try {
    await fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_type: eventType,
        session_id: sessionId,
        path: options?.path ?? window.location.pathname,
        metadata: options?.metadata,
      }),
      keepalive: eventType === "page_view",
    });
  } catch {
    // Analytics must not break the app
  }
}
