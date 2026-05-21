/**
 * Pinned upstream sources for Layer-2 compose.
 * Bump `rev` when intentionally updating snapshots.
 */

export type ManifestEntry = {
  id: string;
  description: string;
  /** raw.githubusercontent.com or similar */
  url: string;
  rev: string;
  /** Path inside generated project root */
  targetPath: string;
};

export const TEMPLATE_MANIFEST: ManifestEntry[] = [
  {
    id: "github-ci-node",
    description: "Node CI workflow (lint + typecheck)",
    url: "https://raw.githubusercontent.com/actions/starter-workflows/main/ci/node.js.yml",
    rev: "starter-workflows@main",
    targetPath: ".github/workflows/ci.yml",
  },
];

export const COMPOSE_GUIDELINES = {
  codegen: [
    "Architecture paths and feature provider wiring",
    "Screen scaffolds merged with NativeForge conventions",
    "WizardPayload-specific README sections",
  ],
  fetch: ["CI workflows", "Jest preset seeds when upstream provides them"],
  postInstall: [
    "expo install --fix",
    "eas build:configure",
    "expo prebuild (MMKV / custom native modules)",
    "RN CLI bootstrap-native.sh",
  ],
} as const;
