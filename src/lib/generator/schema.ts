import * as z from "zod";

import type { WizardPayload } from "./types";

const featureSchema = z.object({
  navigation: z.boolean(),
  stateZustand: z.boolean(),
  tanstackQuery: z.boolean(),
  axios: z.boolean(),
  rhfAndZod: z.boolean(),
  mmkv: z.boolean(),
  i18n: z.boolean(),
  reanimated: z.boolean(),
  styling: z.enum(["nativewind", "stylesheet"]),
});

export const wizardPayloadSchema: z.ZodType<WizardPayload> = z.object({
  projectName: z.string().min(2).max(64),
  displayName: z.string().max(80).optional(),
  packageManager: z.enum(["npm", "yarn", "pnpm"]),
  runtime: z.enum(["expo", "rn-cli"]),
  template: z.enum(["blank", "todo", "auth"]),
  architecture: z.enum(["feature-based", "atomic", "mvc"]),
  features: featureSchema,
});
