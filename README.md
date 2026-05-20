# NativeForge

Configurable Expo + TypeScript project generator. The dashboard is this Next.js app at the repo root.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to run the wizard and download generated ZIPs.

## Analytics (Supabase)

Copy `.env.example` to `.env.local`, run the SQL migration, and add your Supabase keys. See [docs/SUPABASE_ANALYTICS.md](docs/SUPABASE_ANALYTICS.md).

## Deploy (Vercel)

Push `main` to GitHub, then import the repo on Vercel and add the same env vars as `.env.local`. Step-by-step: [docs/DEPLOY_VERCEL.md](docs/DEPLOY_VERCEL.md). CLI helper: `chmod +x scripts/push-vercel-env.sh && ./scripts/push-vercel-env.sh` after `npx vercel login`.

## Why it was ever under `web/`

`create-next-app` failed when targeting the repo root because the folder name `NativeForge` is not a valid npm package name (no capital letters). A `web/` subfolder was used as a lowercase workaround. The app now lives at the root; `package.json` uses the name `nativeforge`.

## License

Private / MIT (set as needed).
