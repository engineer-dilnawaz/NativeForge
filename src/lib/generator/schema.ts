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
  devToolkit: z.boolean().optional().default(false),
  secureStore: z.boolean().optional().default(false),
  flashList: z.boolean().optional().default(false),
  envValidation: z.boolean().optional().default(false),
});

const bundleIdSchema = z
  .string()
  .regex(/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/i)
  .max(128)
  .optional();

export const wizardPayloadSchema: z.ZodType<WizardPayload> = z.object({
  projectName: z.string().min(2).max(64),
  displayName: z.string().max(80).optional(),
  iosBundleId: bundleIdSchema,
  androidPackage: bundleIdSchema,
  packageManager: z.enum(["npm", "yarn", "pnpm"]),
  runtime: z.enum(["expo", "rn-cli"]),
  template: z.enum(["blank", "todo", "auth", "tabs"]),
  architecture: z.enum(["feature-based", "atomic", "mvc"]),
  features: featureSchema,
});
