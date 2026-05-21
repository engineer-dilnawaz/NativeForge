# Supabase analytics setup

NativeForge records anonymous usage events in Supabase:

| Event | When |
|-------|------|
| `page_view` | Each route change (home, wizard, privacy, etc.) |
| `wizard_open` | First visit to `/wizard` in a browser session |
| `project_generate` | User clicks **Download ZIP** (config snapshot) |
| `download_success` | Server successfully built and returned the ZIP |
| `config_shared` | User copied a shareable wizard URL |
| `config_imported` | User imported `nativeforge.config.json` |
| `config_exported` | User exported config JSON |
| `config_restored` | User resumed draft or a recent config |

Visitors get a random `session_id` in `localStorage` (`nf_analytics_session`). No login required.

Each row includes an **`environment`** tag (`development`, `preview`, or `production`) set on the server so local debugging does not mix with live traffic.

## 1. Create a Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Copy **Project URL** and **anon** / **service_role** keys from **Settings → API**.

## 2. Run the migration

In **SQL Editor**, paste and run:

1. `supabase/migrations/20260520120000_analytics_events.sql`
2. `supabase/migrations/20260520130000_analytics_environment.sql`
3. `supabase/migrations/20260521120000_analytics_config_events.sql` (config share/restore events)

Or with the CLI: `supabase link` then `supabase db push`.

## 3. Configure env

Copy `.env.example` → `.env.local` and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Local only — tags events as development
ANALYTICS_ENV=development
```

On **Vercel production**, omit `ANALYTICS_ENV` (or set `ANALYTICS_ENV=production`); `VERCEL_ENV` is used automatically. Preview deployments get `preview` unless you override.

Restart `yarn dev`. Without Supabase vars, the app still runs; events are skipped.

## 4. View data

**Table Editor → `analytics_events`**, or example SQL:

```sql
-- Unique visitors (sessions) per day — production only (exclude local dev)
select
  date_trunc('day', created_at) as day,
  count(distinct session_id) as visitors
from analytics_events
where event_type = 'page_view'
  and environment = 'production'
group by 1
order by 1 desc;

-- Dev traffic while testing yarn dev
select event_type, path, created_at, session_id
from analytics_events
where environment = 'development'
order by created_at desc
limit 50;

-- Successful downloads (production)
select created_at, session_id, metadata->>'slug' as slug, metadata->>'runtime' as runtime
from analytics_events
where event_type = 'download_success'
  and environment = 'production'
order by created_at desc
limit 50;
```

## Security

- **Service role** is used only in server routes (`/api/analytics`, `/api/generate`). Never add it to client code.
- RLS is enabled with **no public policies** — only the service role can insert/read.
- Do not put emails or secrets in `metadata`.
