-- SOCAN Stats: statements, works, royalty lines, stats functions, storage.
-- Single-user app, but every row is owned by a user and protected by RLS.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.statements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  payment_run_code text not null,               -- e.g. P2611-15 (unique per statement)
  payment_date date,                            -- PaymentRunDate
  distribution_periods text[] not null default '{}', -- e.g. {202610}
  statement_descriptions text[] not null default '{}',
  file_name text,
  file_path text,                               -- path in the "statements" storage bucket
  line_count integer not null default 0,
  total_net numeric(14, 4) not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, payment_run_code)
);

create table public.works (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,                          -- display title
  title_key text not null,                      -- normalised title used for matching
  iswc text,
  socan_work_number text,
  created_at timestamptz not null default now()
);

create unique index works_user_iswc_idx on public.works (user_id, iswc) where iswc is not null;
create unique index works_user_work_number_idx on public.works (user_id, socan_work_number) where socan_work_number is not null;
create index works_user_title_key_idx on public.works (user_id, title_key);

create table public.royalty_lines (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  statement_id uuid not null references public.statements (id) on delete cascade,
  work_id uuid not null references public.works (id) on delete restrict,
  line_no integer not null,                     -- row number in the CSV

  distribution_code text,                       -- F26101, D26103...
  statement_description text,
  distribution_type text,                       -- Foreign / Domestic
  category text,                                -- Television, Radio... (numeric prefix removed)
  distribution_period text,
  right_type text,                              -- PER...
  pool_code text,
  pool_description text,
  remitting_society text,                       -- ASCAP, PRS, SOCAN...
  territory text,                               -- USA, UNITED KINGDOM, CANADA...
  media_source text,                            -- broadcaster / platform
  media_product text,
  show_title text,                              -- production / series (The Baldwins)
  episode_title text,
  music_usage text,                             -- Background Instrumental...
  work_duration integer,                        -- seconds
  right_owner_role text,
  right_owner_share numeric(9, 4),
  usage_count bigint,
  gross_amount numeric(14, 4),
  commission numeric(14, 4),
  net_amount numeric(14, 4) not null default 0,
  allocation_date date,
  performance_start date,
  performance_end date,
  raw jsonb not null                            -- the full original CSV row
);

create index royalty_lines_statement_idx on public.royalty_lines (statement_id);
create index royalty_lines_work_idx on public.royalty_lines (work_id);
create index royalty_lines_user_idx on public.royalty_lines (user_id);

-- ---------------------------------------------------------------------------
-- Row level security: owner only
-- ---------------------------------------------------------------------------

alter table public.statements enable row level security;
alter table public.works enable row level security;
alter table public.royalty_lines enable row level security;

create policy "Owner can do everything" on public.statements
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Owner can do everything" on public.works
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Owner can do everything" on public.royalty_lines
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Stats functions (security invoker, so RLS applies)
-- ---------------------------------------------------------------------------

-- Totals grouped by one dimension, optionally limited to one statement or one work.
-- p_dim: work | statement | society | territory | category | media_source |
--        show | usage_type | distribution_type | role
create or replace function public.royalty_breakdown(
  p_dim text,
  p_statement_id uuid default null,
  p_work_id uuid default null
)
returns table (label text, ref_id uuid, sort_key text, net numeric, lines bigint, usage bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select
    x.label,
    x.ref_id,
    min(x.sort_key) as sort_key,
    sum(x.net_amount) as net,
    count(*) as lines,
    coalesce(sum(x.usage_count), 0)::bigint as usage
  from (
    select
      coalesce(nullif(trim(case p_dim
        when 'work' then w.title
        when 'statement' then s.payment_run_code
        when 'society' then l.remitting_society
        when 'territory' then l.territory
        when 'category' then l.category
        when 'media_source' then l.media_source
        when 'show' then l.show_title
        when 'usage_type' then l.music_usage
        when 'distribution_type' then l.distribution_type
        when 'role' then l.right_owner_role
      end), ''), 'Unspecified') as label,
      case p_dim when 'work' then w.id when 'statement' then s.id end as ref_id,
      case p_dim when 'statement' then s.payment_date::text end as sort_key,
      l.net_amount,
      l.usage_count
    from royalty_lines l
    join works w on w.id = l.work_id
    join statements s on s.id = l.statement_id
    where (p_statement_id is null or l.statement_id = p_statement_id)
      and (p_work_id is null or l.work_id = p_work_id)
  ) x
  group by x.label, x.ref_id
  order by net desc;
$$;

-- Totals per statement split by one dimension (for "over time" charts).
create or replace function public.royalty_by_statement(p_dim text, p_work_id uuid default null)
returns table (statement_id uuid, payment_run_code text, payment_date date, label text, net numeric)
language sql
stable
security invoker
set search_path = public
as $$
  select
    s.id,
    s.payment_run_code,
    s.payment_date,
    coalesce(nullif(trim(case p_dim
      when 'work' then w.title
      when 'society' then l.remitting_society
      when 'territory' then l.territory
      when 'category' then l.category
      when 'media_source' then l.media_source
      when 'show' then l.show_title
      when 'distribution_type' then l.distribution_type
    end), ''), 'Unspecified') as label,
    sum(l.net_amount) as net
  from royalty_lines l
  join works w on w.id = l.work_id
  join statements s on s.id = l.statement_id
  where (p_work_id is null or l.work_id = p_work_id)
  group by s.id, s.payment_run_code, s.payment_date, 4
  order by s.payment_date, net desc;
$$;

grant execute on function public.royalty_breakdown(text, uuid, uuid) to authenticated;
grant execute on function public.royalty_by_statement(text, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: private bucket for the original CSV files, one folder per user
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('statements', 'statements', false)
on conflict (id) do nothing;

create policy "Owner can read statement files" on storage.objects
  for select to authenticated
  using (bucket_id = 'statements' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Owner can upload statement files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'statements' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Owner can delete statement files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'statements' and (storage.foldername(name))[1] = (select auth.uid())::text);
