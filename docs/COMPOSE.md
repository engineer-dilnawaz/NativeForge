# Compose vs codegen

NativeForge uses three layers when building a generated ZIP:

## Layer 1 — NativeForge owns (codegen)

- Wizard config schema (`WizardPayload`)
- Architecture-specific folder layouts (feature-based, atomic, MVC)
- Feature wiring (Zustand, Query, auth, i18n providers)
- Live preview and merge rules

## Layer 2 — Pinned upstream (fetch at ZIP time)

Entries in [`src/lib/generator/template-manifest.ts`](../src/lib/generator/template-manifest.ts) describe files fetched from official repos (GitHub raw) with embedded fallbacks if fetch fails.

- CI workflow templates
- Jest / editor config seeds

Bump manifest `rev` when updating upstream snapshots.

## Layer 3 — Post-install (user runs official CLIs)

Generated projects include `scripts/nativeforge-setup.sh` that runs:

- Package install (npm/yarn/pnpm from config)
- `npx expo install --fix` (Expo)
- Documented next steps for EAS (`eas build:configure`), prebuild, and RN CLI bootstrap

**Rule:** If Expo or React Native ships a maintained command, document or run it—do not hand-maintain equivalent config (e.g. full `eas.json` matrices).

## RN CLI native folders

Already delegated to `@react-native-community/cli init` via `scripts/bootstrap-native.sh`.
