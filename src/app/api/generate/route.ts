import { recordAnalyticsEvent } from "@/lib/analytics/record";
import {
  generateProjectZip,
  normalizePayload,
  wizardPayloadSchema,
} from "@/lib/generator";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let jsonBody: unknown;
  try {
    jsonBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const parsed = wizardPayloadSchema.safeParse(jsonBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const config = normalizePayload(parsed.data);
  const buf = await generateProjectZip(config);
  const zipBytes = new Uint8Array(buf);

  const sessionId =
    req.headers.get("x-analytics-session")?.trim() || "unknown";
  void recordAnalyticsEvent({
    event_type: "download_success",
    session_id: sessionId,
    path: "/wizard",
    metadata: {
      slug: config.slug,
      runtime: config.runtime,
      template: config.template,
      architecture: config.architecture,
      package_manager: config.packageManager,
    },
  });

  return new NextResponse(zipBytes, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="nativeforge-${config.slug}.zip"`,
    },
  });
}
