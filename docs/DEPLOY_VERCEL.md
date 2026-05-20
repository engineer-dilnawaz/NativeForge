# Deploy NativeForge to Vercel

Production build verified locally with `yarn build`. Next.js auto-detects on Vercel; no `vercel.json` required.

## Prerequisites

1. **Supabase** — migrations applied ([SUPABASE_ANALYTICS.md](./SUPABASE_ANALYTICS.md)).
2. **`.env.local`** — copy from `.env.example` with real keys (never commit).
3. **Git** — push latest `main` to GitHub (`engineer-dilnawaz/NativeForge`). Vercel deploys from the remote branch, not your laptop only.

## Option A — Vercel Dashboard (recommended)

1. Open [vercel.com/new](https://vercel.com/new) and import **NativeForge**.
2. Framework: **Next.js**. Build: `yarn build` (or default). Install: `yarn install`.
3. **Environment Variables** — add for **Production** and **Preview**:

   | Name | Notes |
   |------|--------|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` public key |
   | `SUPABASE_SERVICE_ROLE_KEY` | `service_role` — mark **Sensitive**; server-only |

4. Do **not** set `ANALYTICS_ENV` on production. Preview/production use `VERCEL_ENV` automatically ([`environment.ts`](../src/lib/analytics/environment.ts)).
5. Deploy. After env changes, **Redeploy** from the Deployments tab.

## Option B — Vercel CLI

```bash
npx vercel login
npx vercel link          # in repo root
./scripts/push-vercel-env.sh
npx vercel --prod
```

`push-vercel-env.sh` reads `.env.local` and uploads vars (skips `ANALYTICS_ENV` so Vercel auto-tagging works).

## Verify production

1. Open the deployment URL — `/`, `/wizard`, `/privacy` load.
2. Use the wizard and download a ZIP once.
3. Supabase → **Table Editor** → `analytics_events` → filter `environment = production`.
4. If analytics are empty: **Vercel → Project → Logs** for `/api/analytics` and `/api/generate`. Missing `SUPABASE_SERVICE_ROLE_KEY` skips inserts (app still runs).

## Security

- Never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`.
- `.env.local` and `.vercel/` are gitignored.
- Optional: use a separate Supabase project for **Preview** env vars only.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Build fails on Vercel | Match Node 20.x in Project Settings; run `yarn build` locally. |
| Analytics only in `development` | Production deploy missing service role key or wrong Supabase project. |
| Old code live | Push to `main`; Vercel redeploys on push if Git integration is on. |
