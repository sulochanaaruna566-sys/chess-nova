-- Run this in Supabase SQL Editor once for CHESS NOVA.
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  event_type text not null,
  visitor_id text not null,
  created_at timestamptz not null default now()
);
create index if not exists analytics_events_type_idx on public.analytics_events(event_type);
create index if not exists analytics_events_visitor_idx on public.analytics_events(visitor_id);

create table if not exists public.comments (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 30),
  message text not null check (char_length(message) between 3 and 500),
  status text not null default 'approved',
  created_at timestamptz not null default now()
);
create index if not exists comments_created_idx on public.comments(created_at desc);

alter table public.analytics_events enable row level security;
alter table public.comments enable row level security;

-- Do not create public policies. The Node server accesses these tables using
-- SUPABASE_SERVICE_ROLE_KEY, which must remain private in Render environment variables.


-- Exact distinct-visitor count, even when the analytics table grows beyond the API row limit.
create or replace function public.nova_admin_metrics()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'unique_visitors', (select count(distinct visitor_id) from public.analytics_events)
  );
$$;
revoke all on function public.nova_admin_metrics() from public, anon, authenticated;
grant execute on function public.nova_admin_metrics() to service_role;
