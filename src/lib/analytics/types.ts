export const ANALYTICS_EVENT_TYPES = [
  "page_view",
  "wizard_open",
  "project_generate",
  "download_success",
  "config_shared",
  "config_imported",
  "config_exported",
  "config_restored",
] as const;

export type AnalyticsEventType = (typeof ANALYTICS_EVENT_TYPES)[number];

export type AnalyticsEventPayload = {
  event_type: AnalyticsEventType;
  session_id: string;
  path?: string;
  metadata?: Record<string, unknown>;
};
