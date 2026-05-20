import { getSupabaseAdmin } from "@/lib/supabase/admin";

import { getAnalyticsEnvironment } from "./environment";
import type { AnalyticsEventPayload } from "./types";

export async function recordAnalyticsEvent(
  event: AnalyticsEventPayload,
): Promise<{ ok: boolean; skipped?: boolean }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { ok: false, skipped: true };
  }

  const environment = getAnalyticsEnvironment();

  const { error } = await supabase.from("analytics_events").insert({
    event_type: event.event_type,
    session_id: event.session_id,
    path: event.path ?? null,
    metadata: event.metadata ?? {},
    environment,
  });

  if (error) {
    console.error(
      `[analytics] insert failed (${environment}):`,
      error.message,
    );
    return { ok: false };
  }

  return { ok: true };
}
