-- NativeForge anonymous analytics (page views, wizard, downloads)
-- Run in Supabase SQL Editor or via: supabase db push

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_type text not null check (
    event_type in (
      'page_view',
      'wizard_open',
      'project_generate',
      'download_success'
    )
  ),
  session_id text not null,
  path text,
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists analytics_events_created_at_idx
  on public.analytics_events (created_at desc);

create index if not exists analytics_events_event_type_idx
  on public.analytics_events (event_type);

create index if not exists analytics_events_session_id_idx
  on public.analytics_events (session_id);

comment on table public.analytics_events is
  'Anonymous product analytics: visits, wizard usage, successful ZIP downloads.';

alter table public.analytics_events enable row level security;

-- No policies: only service_role (server API) can read/write.
