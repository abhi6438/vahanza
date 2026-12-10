-- 0017: मिस्त्री (mechanic) — the third role (one phone number = one role).
-- Shop details for mechanics, the 'mechanic' role value, mechanic verification kind.
-- Run after 0016_brand_name_vahanadda.sql. Safe to run more than once.
-- NOTE: the new enum value is added here but never used as a value in this file
-- (Postgres refuses a new enum value inside the transaction that added it).

alter type public.user_role add value if not exists 'mechanic';

-- One row per mechanic profile. Shop name = profiles.business_name, place = profiles.district/state/location.
create table if not exists public.mechanic_details (
  profile_id       uuid primary key references public.profiles (id) on delete cascade,
  tenant_id        text not null references public.tenants (id),
  vehicles         text[] not null default '{}',          -- truck, trailer, bus, car, jcb, tractor, auto, pickup
  work_types       text[] not null default '{}',          -- engine, electrical, tyre, welding, ac, denting, brake, service
  on_road          boolean not null default false,        -- goes to vehicles broken down on the road
  timing           text,                                  -- day | late | h24
  landmark         text,                                  -- "Bypass, near petrol pump" (no phone numbers)
  is_open          boolean not null default true,         -- "आज दुकान खुली है" switch; off = hidden from lists
  open_changed_at  timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

alter table public.mechanic_details drop constraint if exists mechanic_details_vehicles_check;
alter table public.mechanic_details add constraint mechanic_details_vehicles_check
  check (vehicles <@ array['truck', 'trailer', 'bus', 'car', 'jcb', 'tractor', 'auto', 'pickup']::text[]
         and cardinality(vehicles) <= 8);
alter table public.mechanic_details drop constraint if exists mechanic_details_work_types_check;
alter table public.mechanic_details add constraint mechanic_details_work_types_check
  check (work_types <@ array['engine', 'electrical', 'tyre', 'welding', 'ac', 'denting', 'brake', 'service']::text[]
         and cardinality(work_types) <= 8);
alter table public.mechanic_details drop constraint if exists mechanic_details_timing_check;
alter table public.mechanic_details add constraint mechanic_details_timing_check
  check (timing is null or timing in ('day', 'late', 'h24'));
alter table public.mechanic_details drop constraint if exists mechanic_details_landmark_check;
alter table public.mechanic_details add constraint mechanic_details_landmark_check
  check (landmark is null or char_length(landmark) <= 80);

create index if not exists mechanic_details_tenant_open_idx on public.mechanic_details (tenant_id) where is_open;
create index if not exists mechanic_details_vehicles_idx    on public.mechanic_details using gin (vehicles);
create index if not exists mechanic_details_work_types_idx  on public.mechanic_details using gin (work_types);

drop trigger if exists mechanic_details_touch on public.mechanic_details;
create trigger mechanic_details_touch before update on public.mechanic_details
  for each row execute function public.touch_updated_at();

alter table public.mechanic_details enable row level security;
revoke all on public.mechanic_details from anon, authenticated;

-- "N people called you this week" on the mechanic home (contact reveals are rows in events).
create index if not exists events_mechanic_reveal_idx on public.events ((props->>'mechanic_id'), ts desc)
  where name = 'contact_reveal' and props ? 'mechanic_id';

-- Verified badge for mechanics: shop board + selfie (same flow as owners).
alter table public.verifications drop constraint if exists verifications_kind_check;
alter table public.verifications add constraint verifications_kind_check
  check (kind in ('driver_licence', 'owner_business', 'mechanic_shop'));
