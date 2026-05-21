-- Extend analytics event types for config sharing / restore

alter table public.analytics_events
  drop constraint if exists analytics_events_event_type_check;

alter table public.analytics_events
  add constraint analytics_events_event_type_check
  check (
    event_type in (
      'page_view',
      'wizard_open',
      'project_generate',
      'download_success',
      'config_shared',
      'config_imported',
      'config_exported',
      'config_restored'
    )
  );
