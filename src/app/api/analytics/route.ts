import { NextResponse } from "next/server";
import { z } from "zod";

import { recordAnalyticsEvent } from "@/lib/analytics/record";
import { ANALYTICS_EVENT_TYPES } from "@/lib/analytics/types";

export const runtime = "nodejs";

const bodySchema = z.object({
  event_type: z.enum(ANALYTICS_EVENT_TYPES),
  session_id: z.string().min(8).max(64),
  path: z.string().max(512).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const result = await recordAnalyticsEvent({
    event_type: parsed.data.event_type,
    session_id: parsed.data.session_id,
    path: parsed.data.path,
    metadata: parsed.data.metadata,
  });

  if (result.skipped) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  return NextResponse.json({ ok: result.ok });
}
