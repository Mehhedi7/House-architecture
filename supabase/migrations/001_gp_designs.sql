-- Ghor Planner (ঘর প্ল্যানার) Database Migration
-- Table: public.gp_designs

create table if not exists public.gp_designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  plot_length numeric not null default 40,
  plot_width numeric not null default 30,
  unit text not null default 'feet',
  floors int not null default 1 check (floors >= 1 and floors <= 6),
  floor_height numeric not null default 10,
  wall_thickness numeric not null default 5,
  future_foundation boolean not null default false,
  data jsonb not null default '{"floors":[]}'::jsonb,
  share_enabled boolean not null default false,
  share_slug text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists gp_designs_user_id_idx on public.gp_designs(user_id);
create index if not exists gp_designs_share_slug_idx on public.gp_designs(share_slug) where share_enabled = true;

create or replace function public.gp_set_updated_at()
returns trigger
language plpgsql
security invoker
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists gp_designs_updated_at on public.gp_designs;
create trigger gp_designs_updated_at
  before update on public.gp_designs
  for each row
  execute function public.gp_set_updated_at();

alter table public.gp_designs enable row level security;

grant select, insert, update, delete on public.gp_designs to authenticated;
grant select on public.gp_designs to anon;

drop policy if exists "Owners can select own designs" on public.gp_designs;
create policy "Owners can select own designs"
  on public.gp_designs for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Owners can insert own designs" on public.gp_designs;
create policy "Owners can insert own designs"
  on public.gp_designs for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners can update own designs" on public.gp_designs;
create policy "Owners can update own designs"
  on public.gp_designs for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners can delete own designs" on public.gp_designs;
create policy "Owners can delete own designs"
  on public.gp_designs for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Public can view shared designs" on public.gp_designs;
create policy "Public can view shared designs"
  on public.gp_designs for select
  to anon, authenticated
  using (share_enabled = true and share_slug is not null);
