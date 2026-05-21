# NativeForge

**Expo & React Native project generator** — configure a production-ready TypeScript starter in minutes, preview the file tree and source, then download a runnable ZIP.

**Live app:** [https://nativeforge.vercel.app](https://nativeforge.vercel.app/) — use the wizard in the browser, no clone required.

The dashboard is a [Next.js](https://nextjs.org) app at the repository root. Generated projects target **Expo** or **React Native CLI**, with optional modules for navigation, state, networking, forms, storage, i18n, animations, and styling.

---

## Features

| Area | Options |
|------|---------|
| **Runtime** | Expo, React Native CLI |
| **Templates** | Blank, Todo, Auth |
| **Architecture** | Feature-based, Atomic, MVC |
| **Package manager** | npm, Yarn, pnpm |
| **Modules** | React Navigation, Zustand, TanStack Query, Axios, React Hook Form + Zod, MMKV, i18n, Reanimated |
| **Styling** | NativeWind or StyleSheet |
| **Wizard UX** | Live folder preview, code preview, install snippets, architecture diagram, draft restore, share URL, config JSON import/export |
| **DX extras** | Dev toolkit (CI, Jest, VS Code), compatibility hints, post-download checklist, optional SecureStore / FlashList / env validation |
| **Templates** | Blank, Todo, Auth, **Tabs** (Expo Router) |
| **Output** | Validated config → server-side ZIP via `/api/generate` or `yarn generate` CLI |

---

## Tech stack

- **Framework:** Next.js 16, React 19, TypeScript
- **UI:** Tailwind CSS 4, shadcn/ui, Base UI
- **Generation:** Zod-validated wizard payload, JSZip, custom codegen under `src/lib/generator/`
- **Analytics:** Supabase (product events) + [Vercel Analytics](https://vercel.com/docs/analytics) (page views on deploy)
- **Deploy:** Vercel

---

## Prerequisites

- **Node.js** 20+
- **Yarn** 1.x (recommended; `yarn.lock` is the source of truth)
- **Supabase** project (optional locally; required for analytics in deployed environments)

---

## Getting started

```bash
git clone https://github.com/engineer-dilnawaz/NativeForge.git
cd NativeForge
yarn install
cp .env.example .env.local   # optional for local analytics
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) (or the [live site](https://nativeforge.vercel.app/)), go to **Wizard**, configure your app, and download a ZIP.

| Script | Description |
|--------|-------------|
| `yarn dev` | Dev server (`localhost:3000`) |
| `yarn build` | Production build |
| `yarn start` | Serve production build |
| `yarn lint` | ESLint |
| `yarn generate` | Build ZIP from `nativeforge.config.json` (needs `yarn dev` or production URL) |

---

## Environment variables

Copy [`.env.example`](.env.example) to `.env.local` and fill in values from the [Supabase dashboard](https://supabase.com/dashboard) → **Project Settings → API**.

| Variable | Scope | Purpose |
|----------|--------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Anon key (client-safe) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** | Inserts analytics rows; never expose to the browser |
| `ANALYTICS_ENV` | Server | `development` \| `preview` \| `production` — omit on Vercel production (`VERCEL_ENV` is used automatically) |

Vercel Analytics requires no extra env vars when the project is linked on Vercel and `<Analytics />` is in the root layout.

---

## Analytics

Two layers, complementary purposes:

1. **Supabase** — wizard funnel and product events (`page_view`, `wizard_open`, `project_generate`, `download_success`). Anonymous `session_id` in `localStorage`; rows tagged by `environment`. Setup: [docs/SUPABASE_ANALYTICS.md](docs/SUPABASE_ANALYTICS.md).
2. **Vercel Analytics** — aggregate visitors and page views on production deployments (`@vercel/analytics` in `src/app/layout.tsx`).

Apply SQL migrations before enabling Supabase analytics:

```text
supabase/migrations/20260520120000_analytics_events.sql
supabase/migrations/20260520130000_analytics_environment.sql
```

---

## Deployment

**Production:** [https://nativeforge.vercel.app](https://nativeforge.vercel.app/) (Vercel, `main` branch).

To deploy your own fork or update the existing project, use [Vercel](https://vercel.com) with the same Supabase variables as production. Full checklist: [docs/DEPLOY_VERCEL.md](docs/DEPLOY_VERCEL.md).

```bash
npx vercel login
npx vercel link
chmod +x scripts/push-vercel-env.sh && ./scripts/push-vercel-env.sh
npx vercel --prod
```

After deploy, verify `/`, `/wizard`, and a test ZIP download on the production URL (currently [nativeforge.vercel.app](https://nativeforge.vercel.app/)). Vercel Analytics data appears in the project dashboard after you browse the live site.

---

## Project structure

```text
src/
├── app/                 # Routes, API (generate, analytics), layout
├── components/          # Wizard UI, layout shell, analytics provider
├── config/site.ts       # Brand color, site name, owner links
└── lib/
    ├── generator/       # Schema, codegen, ZIP assembly
    ├── analytics/       # Supabase event recording
    └── wizard/            # Wizard step metadata
docs/                    # Deploy and analytics guides
supabase/migrations/     # Analytics tables
```

Brand and metadata are centralized in [`src/config/site.ts`](src/config/site.ts) — update before a public launch.

---

## Documentation

| Guide | Contents |
|-------|----------|
| [docs/SUPABASE_ANALYTICS.md](docs/SUPABASE_ANALYTICS.md) | Migrations, env, event schema, querying |
| [docs/DEPLOY_VERCEL.md](docs/DEPLOY_VERCEL.md) | Vercel import, env vars, verification |
| [docs/COMPOSE.md](docs/COMPOSE.md) | Compose vs codegen (upstream templates + post-install scripts) |

---

## License

**Copyright © 2026 [Dilnawaz Khan](https://github.com/engineer-dilnawaz). All rights reserved.**

NativeForge — the website, branding, UI, and source in this repository — is owned by Dilnawaz Khan. Nothing here is open source by default: you may not copy, modify, distribute, deploy, or reuse any part of this project without **prior written permission**.

For licensing, collaboration, forks, or any other use, contact **[dilnawaz.khan.engineer@gmail.com](mailto:dilnawaz.khan.engineer@gmail.com)** before proceeding.

Full terms: [LICENSE](LICENSE).
