export const ANALYTICS_ENVIRONMENTS = [
  "development",
  "production",
  "preview",
] as const;

export type AnalyticsEnvironment = (typeof ANALYTICS_ENVIRONMENTS)[number];

function isAnalyticsEnvironment(value: string): value is AnalyticsEnvironment {
  return (ANALYTICS_ENVIRONMENTS as readonly string[]).includes(value);
}

/** Server-only label for analytics rows. Never trust client input for this. */
export function getAnalyticsEnvironment(): AnalyticsEnvironment {
  const explicit = process.env.ANALYTICS_ENV?.trim().toLowerCase();
  if (explicit && isAnalyticsEnvironment(explicit)) {
    return explicit;
  }

  const vercel = process.env.VERCEL_ENV?.trim().toLowerCase();
  if (vercel === "production") return "production";
  if (vercel === "preview") return "preview";

  if (process.env.NODE_ENV === "production") return "production";

  return "development";
}
