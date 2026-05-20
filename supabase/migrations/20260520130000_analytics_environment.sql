-- Tag analytics by deploy environment (development vs production, etc.)

alter table public.analytics_events
  add column if not exists environment text not null default 'production'
  check (environment in ('development', 'production', 'preview'));

create index if not exists analytics_events_environment_idx
  on public.analytics_events (environment);

create index if not exists analytics_events_env_created_at_idx
  on public.analytics_events (environment, created_at desc);

comment on column public.analytics_events.environment is
  'Deploy environment: development (local), preview (staging), production (live).';
