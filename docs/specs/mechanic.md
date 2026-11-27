# Spec: मिस्त्री (Mechanic) module — first release

Status: ready to build · Written: 27 Nov 2026 · Owner: Abhishek · Next migration: `0017_mechanics.sql`

Read `CLAUDE.md` first. Every rule in CLAUDE.md §2 applies here. Where this spec says "same as drivers", copy the
existing driver code path and change only what is written.

---

## 1. Goal, users, out of scope

**Goal.** Mechanics join for free as the third role. Owners and drivers find a nearby mechanic and call / WhatsApp
them. The public `/mechanics` page shows the real list instead of "coming soon".

**Users.**
- **Mechanic (मिस्त्री)** — garage / roadside mechanic, often low-literacy, cheap Android. Wants customers.
- **Owner / driver** — vehicle broke down or needs repair. Wants a mechanic near them, now.
- **Public visitor** — not logged in; sees the list, must log in to call.
- **Admin** — counts mechanics, finds them in Users, verifies them, blocks bad ones.

**Rules carried over (do not break).**
- One phone number = one role. `mechanic` is a new value of `user_role`. Role change goes through support.
- Phone numbers never appear in lists, cards, public pages, share links. Revealed only by `POST /mechanics/{id}/contact`
  (logged as `contact_reveal`, shares the same 60/day limit).
- **No money**: no prices, rates, fees, "₹", "charges", "paid" anywhere in the mechanic module.
- Multi-tenant, RLS on + revoke for the new table, re-runnable migration, i18n in hi + en.

**Out of scope (later).** Prices / quotes, bookings, SOS / towing, live location, chat, mechanic posts, mechanics
seeing other mechanics, ticks / points / Premium for mechanics, ratings given BY mechanics, mechanic bulk import,
WhatsApp share link / Digital Card for mechanics, weekly push for mechanics, "open today" auto-reset, parts and
transport (stay coming-soon).

---

## 2. User flows

### 2.1 Mechanic: signup → setup → home
1. First page (`/start`) or any page → "लॉगिन" → number + OTP (existing).
2. "आप कौन हैं?" (`/role`): the मिस्त्री tile ("मुझे ग्राहक चाहिए") is now active. Tap → `POST /me {role:"mechanic"}`.
   If the visitor came from the public "आप मिस्त्री हैं? दुकान जोड़ें" button, the mechanic tile is marked "आपके लिए".
3. Setup (`/setup` → `SetupMechanic`), one question per screen, answers saved on the phone (draft) and on the server
   after each step (`finish:false`):
   1. **Name + shop name** (shop optional).
   2. **Shop place** (`PlaceField`: GPS / pincode / city) + landmark (optional).
   3. **Vehicles they repair** (multi, `VehicleGrid`, at least 1).
   4. **Work types** (multi chips, at least 1).
   5. **On-road help** yes/no + **timing** (3 options, default "सुबह से शाम").
   6. **Preview** of their card → "दुकान जोड़ें" (`finish:true`) → `/home`.
4. Mechanic home (`/home` → `MechanicHome`): "आज दुकान खुली है" switch (top), this-week numbers (views, calls),
   own card preview + "बदलें", verify nudge (if not verified), MPIN nudge, one tip.
5. Edit later: Profile → "बदलें" → `/setup?edit` (all 5 steps, prefilled, no preview).

### 2.2 Owner / driver: find a mechanic
1. Bottom tab **मिस्त्री** now opens `/mechanics` (was `/soon`).
2. List "पास के मिस्त्री" (nearest first, only shops that are open). Search box + vehicle row + Filter sheet
   (place + distance, sort, work type, "only roadside help", "only verified").
3. Card: name / shop, open dot, place · km, rating, roadside badge, work chips, vehicles. "पूरी जानकारी" opens the
   full card (counts a view). Card menu ⋮ = report / block (existing `CardMenu`).
4. Call / WhatsApp → `POST /mechanics/{id}/contact` → `tel:` / `wa.me` (existing `ContactButtons`).
5. 3+ hours later, `RatePrompt` on home may ask to rate the mechanic (existing flow, mechanic tags).

### 2.3 Public visitor
1. `/start`: the मिस्त्री tile loses the "जल्द" badge and shows "N मिस्त्री ऐप पर" when N > 0. Tap → `/mechanics`.
2. `/mechanics` (no login): city chip + same search/filter bar, cards with first name + initial, shop name, place,
   work, vehicles, rating, verified. No photo, no id, no number.
3. "कॉल करें" → `setNext('/mechanics')` → `/login`. After login (and role + setup for a new number) they land on the
   logged-in `/mechanics` list.
4. Box at the bottom: "आप मिस्त्री हैं? दुकान मुफ़्त जोड़ें" → sets invite role `mechanic` → `/login`.
5. `/parts` and `/transport` stay the `ComingSoon` page.

---

## 3. Screens

| Route | File | What is on it | States | 3D icon |
|---|---|---|---|---|
| `/role` | `pages/Role.tsx` (change) | Mechanic tile enabled, `pick('mechanic')`, "आपके लिए" when invited (`vz-inv=mechanic`). Remove the "जल्द" badge and grayscale. | busy (disabled tiles), error line | `wrench` |
| `/setup` (mechanic) | `pages/SetupMechanic.tsx` (new); `pages/Setup.tsx` (route by role: driver / owner / mechanic) | Wizard steps from §2.1. Uses `Wizard`, `TextField` (voice on name + shop), `PlaceField`, `VehicleGrid` (all 8 vehicles), `Chips multi` (work types), `OptionList` (yes/no, timing), `MechanicCard self full` preview. Draft key `setup-mechanic`. | Next disabled until step valid; server error under the button (`t('err.<code>')`); busy on Next | step 1 `wrench`, step 2 `pin`, step 3 `truck`, step 4 `gear`, step 5 `phone`, preview `check` |
| `/home` (mechanic) | `pages/MechanicHome.tsx` (new); `pages/Home.tsx` routes `role==='mechanic'` to it | Phone hero: greeting + `ShopOpenSwitch onDark` (same look as driver `AvailabilitySwitch`). Main: "इस हफ़्ते" card (views, calls), "ग्राहक आपको ऐसे देखते हैं" + `MechanicCard self`, "बदलें" (`/setup?edit`). Rail / mobileTop: verify card (if not verified), `PinNudge`, tip card. Not-listed warning if vehicles or work types are empty. | stats: skeleton line while loading; on error hide the stats card (not critical); switch: optimistic, rolls back + error toast | `wrench` (hero none), stats `star` + `phone`, verify `idcard` |
| `/mechanics` (logged in, owner / driver) | `pages/Mechanics.tsx` (new) | `AppShell` title "पास के मिस्त्री", `SearchFilterBar kind="mechanics"`, count, `CardGrid` of `MechanicCard` + `MechanicContact` + `CardMenu`, "और दिखाएँ". Bottom: small card "पुराने पार्ट्स और ट्रांसपोर्ट जल्द" → `/soon`. Mechanic role visiting → `Navigate /home`. | loading `CardSkeletons`; error `ErrorState onRetry`; empty `EmptyState` (with filter: "clear filter" button; without: "दूसरा शहर चुनें" text) | empty art `wrench` size lg |
| `/mechanics` (public) | `pages/PublicJobs.tsx` (change): new `MechanicList()`; `/mechanics` no longer renders `ComingSoon` | Title from stats ("रीवा में 6 मिस्त्री" / "12 मिस्त्री ऐप पर"), city chip + `SearchFilterBar kind="mechanics" publicMode keepPlace`, cards with "कॉल करें" → login, join box for mechanics, "कैसे काम करता है" 1-2-3. | same as above; empty: "अभी यहाँ कोई मिस्त्री नहीं" + join button | `wrench` |
| `/start` | `pages/PublicJobs.tsx` `Chooser` (change) | Mechanic tile: no "जल्द" badge, shows `pub.mechReady` count from `pub.mechanicStats()`. Parts / transport unchanged. | count hidden while loading / on error | `wrench` |
| `/profile` (mechanic) | `pages/Profile.tsx` (change) | Name, shop name, role "मिस्त्री", photo (existing upload), `MechanicCard self full`, "बदलें", verify link, settings / logout. Hide rewards, history, invite, completion nudges for mechanics. | — | — |
| `/soon` | `pages/Soon.tsx` (change) | Remove `'mech'` from `ITEMS` (first big item becomes `parts`); title `t('soonPage.title')` instead of `tabs.mechanic`. | — | `gear` big |
| `/verify` (mechanic) | `pages/Verify.tsx` (no change needed) | Non-driver branch already shows "दुकान / फर्म का बोर्ड … + सेल्फ़ी". Works once the API allows mechanics. | existing | existing |
| Admin dashboard | `pages/admin/AdminDashboard.tsx` (change) | New tile "मिस्त्री" (value `users.mechanics`, sub "N दुकान खुली"). | existing | `wrench` xs |
| Admin users | `pages/admin/AdminUsers.tsx` (change) | Role chips `[all, driver, owner, mechanic]`. Mechanic row: name · shop · place; no posts/interests line. | existing | — |

**Navigation (`components/shell.tsx` `useNavItems`).**
- owner: होम `/home` · मेरी पोस्ट `/posts` · **मिस्त्री `/mechanics`** · प्रोफ़ाइल
- driver: होम · मेरी रुचि `/interests` · **मिस्त्री `/mechanics`** · प्रोफ़ाइल
- mechanic: होम `/home` · जल्द `/soon` (`tabs.soon`, `Icon.sparkle`) · प्रोफ़ाइल `/profile`
- Sidebar "इनाम" (`/rewards`) link hidden for mechanics.

**Routes (`App.tsx`).**
- Remove `'/mechanics'` from the logged-in `Navigate to /home` list; add `<Route path="/mechanics" element={<Mechanics />} />`.
- Public: keep `/mechanics` in the public path list (rename `SOON_PATHS` → `EXTRA_PATHS` for clarity; `/parts`,
  `/transport` still coming soon). Android back from `/mechanics` (public) still goes to `/start`.
- Mechanic role guard: when `profile.role === 'mechanic'`, these routes redirect to `/home`: `/posts*`, `/interests`,
  `/history*`, `/history-requests`, `/rewards`, `/viewers`, `/posts/:id/viewers`, `/invite`, `/mechanics`.

---

## 4. Data model — `supabase/migrations/0017_mechanics.sql`

Notes for the developer:
- `profiles.role` is the enum `public.user_role` (0001). We add `'mechanic'` with `alter type … add value if not exists`.
  Postgres does not allow a new enum value to be **used** in the same transaction it was added in (the Supabase SQL
  editor runs a file as one transaction). So this file never writes the literal `'mechanic'` as a role value (no
  partial index / function / update using it). The API uses it after the migration has committed.
- Shop name reuses `profiles.business_name`. Place reuses `profiles.district/state/pincode/location`. Photo reuses
  `profiles.photo_url`. Rating reuses `ratings` + `profiles.rating_avg/rating_count` (trigger already role-agnostic).
- Profile views reuse `public.profile_views` (its `driver_id` column means "viewed profile id"; no rename).
- `notifications_kind_check`, `admin_actions_target_type_check`, `premium_passes_source_check`: **unchanged** (no new kinds
  / targets). `verifications_kind_check` gets `mechanic_shop`.

```sql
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
```

After it runs: add `0017_mechanics.sql` to README §1 step 2.

---

## 5. API

All under `/api/v1`, all take `X-Brand` → `Depends(tenant_id)` and filter by tenant. Errors use
`HTTPException(status, {"code": "<code>"})` and the app shows `t('err.<code>')` (or `error.generic`).
Test accounts only see test accounts; public lists never show test accounts.

### 5.1 New file `api/vz/routes/mechanics.py` (add `v1.include_router(mechanics.router)` in `main.py`)

Constants (also used by `me.py` and `search.py`; put them in `search.py` to avoid import loops):
```python
MECH_VEHICLES = ("truck", "trailer", "bus", "car", "jcb", "tractor", "auto", "pickup")   # = search.VEHICLES
WORK_TYPES = ("engine", "electrical", "tyre", "welding", "ac", "denting", "brake", "service")
TIMINGS = ("day", "late", "h24")
```
`_viewer()` = copy of `drivers._viewer` (tenant, blocked check). `LISTED` condition used by every list / count:
```sql
p.role = 'mechanic' and p.setup_done and not p.blocked
and m.is_open and cardinality(m.vehicles) > 0 and cardinality(m.work_types) > 0
```

**GET `/mechanics`** — logged-in list. Auth: `owner`, `driver`, `admin`, `super_admin` (mechanic → 403 `{"code":"role"}`).
Query: `S.common` (q, place, district, radius, sort, vehicle, verified; `wheels` ignored) + `S.mechanic_filters`
(`work_types` comma list of WORK_TYPES, `onroad: bool`). `sort` ∈ near | new | rating (`pay` → 422 `{"code":"bad_sort"}`).
`limit` 1–50 (20), `offset` 0–1000.
```json
{"items": [{"id": "uuid", "name": "Raju Kumar", "business_name": "Raju Motor Garage", "photo_url": null,
  "district": "Rewa", "state": "Madhya Pradesh", "landmark": "Bypass, near petrol pump", "verified": true,
  "rating_avg": 4.5, "rating_count": 6, "distance_km": 3, "last_seen_at": "2026-11-27T09:10:00+00:00",
  "vehicles": ["truck", "bus"], "work_types": ["engine", "tyre"], "on_road": true, "timing": "late"}],
 "has_more": false, "total": 1, "place": null}
```
SQL: `from public.profiles p join public.mechanic_details m on m.profile_id = p.id where p.tenant_id = %(tenant)s and
{LISTED} and p.is_test = %(test)s and p.id <> %(me)s {S.mechanic_where()} and {NOT_BLOCKED}`; `distance_km` exactly as
in `drivers.py`; `count(*) over () as total` + `S.page()`. `f.resolve(db, me["district"], me["location"])`.
Near order (`near` string, same style as drivers):
```sql
case when %(loc)s::extensions.geography is null then case when lower(p.district) = lower(%(district)s) then 0 else 1 end end,
p.location operator(extensions.<->) %(loc)s::extensions.geography nulls last,
p.verified desc, p.rating_avg desc nulls last, p.last_seen_at desc nulls last
```

**POST `/mechanics/{id}/contact`** — body `{"via": "call" | "whatsapp"}` (reuse `ContactBody`). Auth: owner, driver,
admin, super_admin (mechanic → 403 `{"code":"role"}`). Steps, same order as `drivers.contact_driver`:
1. reveal count today ≥ `MAX_REVEALS_PER_DAY` (60, same counter as drivers / jobs — the query counts all
   `contact_reveal` events of the user) → 429 `{"code":"too_many_contacts"}`;
2. `is_blocked(me, id)` → 404 `{"code":"not_available"}`;
3. `select p.phone … where p.id = %s and p.tenant_id = %s and p.role = 'mechanic' and p.setup_done and not p.blocked and
   p.is_test = %s` (no `is_open` check: a card seen a minute ago stays callable) → none / no phone → 404 `{"code":"not_available"}`;
4. insert event `name='contact_reveal', screen='mechanic_list', props={"mechanic_id": id, "via": via}` (server row, like drivers);
5. return `{"phone": "91…"}`.

**POST `/mechanics/{id}/view`** → 204. Owner / driver opened the full card. Insert into `profile_views (tenant_id,
driver_id, viewer_id)` selecting the target only if `role='mechanic'`, same tenant, same `is_test`; `on conflict do
nothing`; skip when blocked or viewer is not owner/driver. Never errors.

**PATCH `/me/open`** — body `{"is_open": true}`. Mechanic only (else 403 `{"code":"role"}`).
`insert into public.mechanic_details (profile_id, tenant_id, is_open, open_changed_at) values (…, now()) on conflict
(profile_id) do update set is_open = excluded.is_open, open_changed_at = now()` → `{"is_open": true}`.

**GET `/me/shop`** — mechanic only. `{"is_open": true, "views_week": 12, "calls_week": 3, "listed": true}`.
`views_week` = `count(distinct viewer_id) from profile_views where driver_id = me and day > current_date - 7`;
`calls_week` = `count(distinct user_id) from events where name = 'contact_reveal' and props->>'mechanic_id' = me::text
and ts > now() - interval '7 days'`; `listed` = setup_done and both arrays non-empty and is_open.

### 5.2 `api/vz/routes/public.py` (change)

**GET `/public/mechanics`** — no login. Same filters as the logged-in list (`limit` ≤ 30, `offset` ≤ 300). Text search
on public: first-name prefix, `business_name ilike`, district, landmark (no full-name search). Never returned: `id`,
`photo_url`, `phone`, `last_seen_at`, distance. `name` = first name + initial (same code as `public_drivers`).
```json
{"items": [{"name": "Raju K.", "business_name": "Raju Motor Garage", "district": "Rewa", "state": "Madhya Pradesh",
  "landmark": "Bypass, near petrol pump", "verified": true, "rating_avg": 4.5, "rating_count": 6,
  "vehicles": ["truck"], "work_types": ["engine", "tyre"], "on_road": true, "timing": "late"}],
 "has_more": false, "total": 1, "place": "Rewa"}
```
SQL: `{LISTED} and not p.is_test`. Order: `(%(district)s <> '' and lower(p.district) = lower(%(district)s)) desc`,
then location distance, `p.verified desc`, rating, `p.created_at desc`.

**GET `/public/mechanic-stats?district=Rewa`** → `{"mechanics": 12, "mechanics_here": 6, "on_road": 4, "district": "Rewa"}`
(listed, not test).

### 5.3 `api/vz/search.py` (change)
- Add `WORK_TYPES`, dataclass `MechanicFilters(work_types: list[str], onroad: bool)` with `params()` →
  `{"work_types": list or None, "onroad": bool}`, dependency `mechanic_filters(work_types: str|None = Query(None,
  max_length=80), onroad: bool = Query(False))` using `_list(work_types, set(WORK_TYPES), "work type")`.
- `mechanic_where(public=False)`:
```sql
and not %(nothing)s
and (%(vehicle)s::text is null or %(vehicle)s = any(m.vehicles))
and (%(work_types)s::text[] is null or m.work_types && %(work_types)s::text[])   -- any of the picked work types
and (not %(onroad)s or m.on_road)
and (not %(verified)s or p.verified)
and (not %(place_filter)s or lower(p.district) = lower(%(district)s)
     or (p.location is not null and %(loc)s::extensions.geography is not null
         and extensions.st_dwithin(p.location, %(loc)s::extensions.geography, %(radius_m)s)))
and (%(text)s::text is null or <text>)
-- <text> logged in: p.name ilike %(like)s or p.business_name ilike %(like)s or p.district ilike %(like)s or m.landmark ilike %(like)s
-- <text> public:    split_part(p.name, ' ', 1) ilike %(prefix)s or p.business_name ilike %(like)s or p.district ilike %(like)s or m.landmark ilike %(like)s
```
- `mechanic_order(sort, near)`: `new` → `p.created_at desc`; `rating` → `p.rating_avg desc nulls last, p.rating_count desc`;
  `near` → `near`; `pay` is rejected in the route before this.
- Phone numbers stay unsearchable (existing `parse_q` already drops digit runs).

### 5.4 `api/vz/routes/me.py` (change)
- `StartBody.role: Literal["driver", "owner", "mechanic"]`. After insert: if role is mechanic, `insert into
  public.mechanic_details (profile_id, tenant_id) values (%s, %s) on conflict do nothing`. Conflict check becomes
  `if row["role"] in ("driver", "owner", "mechanic") and row["role"] != body.role: 409`.
- New model `MechanicDetails`: `vehicles: list[VEHICLES]` (≤8, deduped), `work_types: list[Literal[*WORK_TYPES]]` (≤8,
  deduped), `on_road: bool = False`, `timing: Optional[Literal["day","late","h24"]] = None`,
  `landmark: Optional[str] = Field(None, max_length=80)`, `is_open: bool = True` (read-only in PUT; ignored on save).
- `MeResponse.mechanic: Optional[MechanicDetails]`; `_load()` reads `mechanic_details` for role mechanic.
- `ProfileBody.mechanic: Optional[MechanicDetails]`. In `save_profile`:
  - `business_name` kept for owner **and** mechanic (shop name).
  - landmark: strip, empty → null; ≥5 digits → 422 `{"code":"landmark_has_number"}` (same idea as `name_error`).
  - when `finish` is true and role is mechanic: empty vehicles → 422 `{"code":"need_vehicle"}`, empty work types → 422
    `{"code":"need_work"}`.
  - upsert `mechanic_details` like `driver_details` (only the columns above, never `is_open`).
  - `profile_flags(name, business, None)` as for owners. No `rewards.check_profile` for mechanics (already gated by role).

### 5.5 Trust — `api/vz/routes/trust.py` (change)
- `_person`: `role in ('driver','owner','mechanic')` → report + block work for mechanic cards with no other change
  (`CardMenu target={type:'profile', id}`). Block hides both ways (list uses `NOT_BLOCKED`, contact uses `is_blocked`).
- `MECHANIC_TAGS = {"work", "time", "fast", "honest", "manner"}`; in `rate()`: if `me.role == 'mechanic'` → 403
  `{"code":"not_allowed"}` (mechanics do not rate in this release); `allowed = DRIVER_TAGS if driver, OWNER_TAGS if
  owner, MECHANIC_TAGS if mechanic`.
- `IN_TOUCH_SQL`: add `or e.props->>'mechanic_id' = %(b)s::text` in the `a` branch and `… = %(a)s::text` in the `b` branch.
- `to_rate`: add `union all select (e.props->>'mechanic_id')::uuid, e.ts from public.events e where e.user_id =
  %(me)s::uuid and e.name = 'contact_reveal' and e.props ? 'mechanic_id'`.
- Existing reward `rating_given` stays as is (owner/driver gets points for rating, once per person). No new reward kinds.

### 5.6 Verification — `api/vz/routes/verify.py` (change)
`_me`: allow `mechanic`. Kind on insert: driver → `driver_licence`, owner → `owner_business`, mechanic →
`mechanic_shop`. `review()` unchanged (sets `verified`; `rewards.award("verified")` returns 0 for mechanics because the
kind's roles are driver/owner; `refresh_tick` keeps `tick` null since `vz_tick` only handles driver/owner — correct, no
ticks for mechanics). Admin queue list query: allow the new kind.

### 5.7 Admin — `api/vz/routes/admin.py` (change)
- `stats`: totals add `count(*) filter (where role = 'mechanic') as mechanics` and the profiles filter becomes
  `role in ('driver','owner','mechanic')`; new query `mechanics_open` = listed mechanics (LISTED, not test). Return
  under `users.mechanics`, `users.mechanics_open`. The verified count also includes mechanics. Signups chart unchanged.
- `users`: `role: Optional[Literal["driver","owner","mechanic"]]`; `role in ('driver','owner','mechanic')` in the list,
  `patch_user`, `review_profile` and `review_report` updates. Audit unchanged (`target_type='profile'`).

### 5.8 Growth / cron — `api/vz/growth.py` (change)
- `weekly_views`: add `and p.role = 'driver'` (its text says "owners viewed your profile"; mechanics see views on home).
- Nothing else; `/me/growth` stays driver/owner only.

### 5.9 Not touched
`notify.py` (no new kinds), `rewards.py` (no mechanic kinds), `vz_tick`, imports, posts, work, history, share links.

---

## 6. Frontend

### 6.1 Types + calls — `web/src/lib/api.ts`
```ts
export type WorkType = 'engine' | 'electrical' | 'tyre' | 'welding' | 'ac' | 'denting' | 'brake' | 'service'
export type Timing = 'day' | 'late' | 'h24'
export interface MechanicDetails { vehicles: VehicleKey[]; work_types: WorkType[]; on_road: boolean; timing: Timing | null; landmark: string | null; is_open?: boolean }
export interface MechanicListItem extends MechanicDetails { id: string; name: string | null; business_name: string | null; photo_url: string | null; district: string | null; state: string | null; verified: boolean; rating_avg: number | null; rating_count: number; distance_km: number | null; last_seen_at: string | null }
export interface PublicMechanic extends MechanicDetails { name: string | null; business_name: string | null; district: string | null; state: string | null; verified: boolean; rating_avg: number | null; rating_count: number }
export const listMechanics = (q: MechanicQuery, page: Paging = {}) => api<ListPage<MechanicListItem>>(`/mechanics?${toParams(q, page)}`)
export const contactMechanic = (id: string, via: 'call' | 'whatsapp') => api<{ phone: string }>(`/mechanics/${id}/contact`, { method: 'POST', json: { via } })
export const recordMechanicView = (id: string) => api<void>(`/mechanics/${id}/view`, { method: 'POST' })
export const setShopOpen = (is_open: boolean) => api<{ is_open: boolean }>('/me/open', { method: 'PATCH', json: { is_open } })
export const myShop = () => api<{ is_open: boolean; views_week: number; calls_week: number; listed: boolean }>('/me/shop')
// in `pub`:
mechanics: (q: MechanicQuery, page: Paging = {}) => api<ListPage<PublicMechanic>>(`/public/mechanics?${toParams(q, page)}`, { auth: false }),
mechanicStats: (district?: string | null) => api<{ mechanics: number; mechanics_here: number; on_road: number; district: string | null }>(`/public/mechanic-stats${district ? `?district=${encodeURIComponent(district)}` : ''}`, { auth: false }),
```
Also: `Profile.role` adds `'mechanic'`; `Me.mechanic?: MechanicDetails | null`; `ProfileBody.mechanic?: MechanicDetails`;
`startMe(role: 'driver' | 'owner' | 'mechanic', …)`; `AdminUser.role` adds `'mechanic'`; `AdminStats.users` adds
`mechanics`, `mechanics_open`; `VerifyItem.kind` adds `'mechanic_shop'`. `lib/auth.tsx`: `Role = 'driver' | 'owner' |
'mechanic'`, keep `mechanic` in state (like `driver`) and pass it through `applyMe`.

### 6.2 Catalog — `web/src/lib/catalog.ts` (same `Opt` + `Pair` pattern as `VEHICLES`, `WORK`)
```ts
export const WORK_TYPES: Opt<WorkType>[] = [
  { key: 'engine', label: ['इंजन', 'Engine'] },
  { key: 'electrical', label: ['बिजली / वायरिंग', 'Electrical / wiring'] },
  { key: 'tyre', label: ['टायर / पंचर', 'Tyre / puncture'] },
  { key: 'welding', label: ['वेल्डिंग', 'Welding'] },
  { key: 'ac', label: ['AC', 'AC'] },
  { key: 'denting', label: ['डेंटिंग-पेंटिंग', 'Denting-painting'] },
  { key: 'brake', label: ['ब्रेक / क्लच', 'Brake / clutch'] },
  { key: 'service', label: ['सर्विस / तेल बदलना', 'Service / oil change'] },
]
export const TIMINGS: Opt<Timing>[] = [
  { key: 'day', label: ['सुबह से शाम', 'Morning to evening'] },
  { key: 'late', label: ['देर रात तक', 'Till late night'] },
  { key: 'h24', label: ['24 घंटे', '24 hours'] },
]
```
Mechanic vehicles = all 8 `VEHICLES`.

### 6.3 Search state — `web/src/lib/search.ts` + `components/search.tsx`
- `export interface MechanicQuery extends Base { work_types: WorkType[]; onroad: boolean }`;
  `EMPTY_MECHANICS = { ...base, work_types: [], onroad: false }`; `ListKind = 'drivers' | 'jobs' | 'mechanics'`;
  `AnyQuery` adds `MechanicQuery`; `emptyFor`, `toParams` (`if ('work_types' in q) { set('work_types', q.work_types);
  set('onroad', q.onroad) }` — check this branch **before** the driver/job branches), `sheetCount` (+1 each for
  work types, onroad).
- `SearchFilterBar kind="mechanics"`: placeholder `sf.searchMechanics`; sheet = place + distance, sort (near / new /
  rating; no "pay"), work types (multi `Chips` from `WORK_TYPES`), switch `sf.onRoad`, switch verified; no wheels,
  no driver/job sections. Live button `sf.showMechanics`. Active chips show work-type labels.
- Remembered scopes: `mechanics` (logged in), `pub-mechanics` (public, with saved city like `pub-drivers`).

### 6.4 Components
- `components/cards.tsx` → **`MechanicCard`** `({ data, self, actions, menu, full, onOpen })`, reusing `CompactHead`,
  `CardHead`, `Tag`, `RatingBadge`, `InfoLine`, `Dialog`, `DetailsLink`, `Fact`, `VehicleArt`.
  - `MechanicCardData = { id?, name, business_name?, photo_url?, place, landmark?, verified, rating_avg?, rating_count?, distance_km?, open?: boolean, m: MechanicDetails }`.
  - Title = `business_name || name`; if both, `name` goes in the facts line.
  - Compact: facts `[open dot "दुकान खुली", place · km, ★ rating, roadside "रास्ते पर मदद"]`; middle panel (same box as
    `WhatAndMoney` left side, **no money**): first 3 work-type tags + "+N", vehicles icons (max 2) + names; `InfoLine`:
    timing, landmark. Details dialog shows `full`.
  - Full: `CardHead` (photo, name, verified, rating), landmark (`Icon.pin`), timing (`Icon.clock`), all work types,
    all vehicles, roadside line, `card.numberHidden` when `self`.
  - No tick / Premium / Money / Top on mechanic cards.
- `components/home.tsx`: `ContactButtons target` type adds `'mechanic'`; new `MechanicContact({ mechanicId, name })` =
  `ContactButtons target="mechanic" message={t('mech.waMsg', { name })} reveal={(via) => contactMechanic(mechanicId, via)}`.
- `components/trust.tsx`: `TAGS.mechanic = [work: ['काम अच्छा', 'Good work'], time: ['समय पर', 'On time'],
  fast: ['जल्दी पहुँचे', 'Came quickly'], honest: ['ईमानदार', 'Honest'], manner: ['अच्छा व्यवहार', 'Good behaviour']]`;
  `RatePrompt` picks tags by the ratee's role (`ToRate.role` adds `'mechanic'`).
- `pages/MechanicHome.tsx` has `ShopOpenSwitch` (copy `AvailabilitySwitch`, calls `setShopOpen`, updates `applyMe`
  with the new `mechanic.is_open`, toasts `mech.home.openToast` / `closedToast`).

### 6.5 Analytics (`track` / `trackScreen`; never names or numbers in props)
| Event | Props | When |
|---|---|---|
| `trackScreen('mechanic_<mode>_<step>')` | — | each setup step (`mode` = first / edit; step = about, place, vehicles, work, road, preview) |
| `signup_profile_basic` | `{ role: 'mechanic' }` | first finish (keeps the admin funnel working) |
| `profile_updated` | `{ role: 'mechanic' }` | edit saved |
| `trackScreen('mechanic_home')` | — | mechanic home |
| `shop_open_set` | `{ on }` | switch |
| `trackScreen('mechanics_list')` | — | logged-in list |
| `mechanic_details` | `{ verified }` | full card opened (also calls `recordMechanicView`) |
| `tap_call` / `tap_whatsapp` | `{ target: 'mechanic' }` | existing in `ContactButtons` |
| `list_filter` | `{ kind: 'mechanics', … }` | existing in `SearchFilterBar` |
| `trackScreen('public_mechanics')`, `public_mechanics_view` | `{ city }` | public list (screen name already exists) |
| `public_contact_tap` | `{ from, target: 'mechanic' }` | public Call |
| `mechanic_join_tap` | `{ from: 'public_list' }` | "दुकान जोड़ें" on the public page |

---

## 7. i18n — new keys (add to BOTH `web/src/i18n/hi.json` and `en.json`)

Existing keys reused: `role.mechanic`, `role.mechanicSub`, `role.forYou`, `card.call`, `card.details`, `card.km`,
`card.numberHidden`, `card.newRating`, `badge.verified`, `err.too_many_contacts`, `err.name_*`, `home.more`,
`home.clearFilter`, `home.emptyFilterTitle`, `pub.pickCity`, `pub.howTitle`, `tabs.mechanic`.
Changed value: `pub.wantMechanicSub` → hi "पास के मिस्त्री, सीधे कॉल" / en "Nearby mechanics, call directly".
Work-type, timing and rating-tag labels live in `catalog.ts` / `trust.tsx` as `Pair`s (existing pattern), not here.

| Key | Hindi | English |
|---|---|---|
| `tabs.soon` | जल्द | Soon |
| `soonPage.title` | जल्द आ रहा है | Coming soon |
| `mech.setup.aboutTitle` | आपका और दुकान का नाम | Your name and shop name |
| `mech.setup.name` | आपका नाम | Your name |
| `mech.setup.shop` | दुकान का नाम (अगर है) | Shop name (if any) |
| `mech.setup.shopPh` | जैसे: राजू मोटर गैराज | e.g. Raju Motor Garage |
| `mech.setup.placeTitle` | आपकी दुकान कहाँ है? | Where is your shop? |
| `mech.setup.placeSub` | दुकान पर हैं तो GPS दबाएँ, पास के ग्राहक आपको ढूँढ लेंगे। | At the shop? Tap GPS so nearby customers can find you. |
| `mech.setup.landmark` | पहचान की जगह | Landmark |
| `mech.setup.landmarkPh` | जैसे: बाईपास, पेट्रोल पंप के पास | e.g. Bypass, near the petrol pump |
| `mech.setup.vehiclesTitle` | कौन-सी गाड़ियाँ ठीक करते हैं? | Which vehicles do you repair? |
| `mech.setup.pickMany` | जितने चाहें चुनें | Pick all that apply |
| `mech.setup.workTitle` | कौन-सा काम करते हैं? | What work do you do? |
| `mech.setup.roadTitle` | रास्ते में खराब गाड़ी ठीक करने जाते हैं? | Do you go to fix vehicles broken down on the road? |
| `mech.setup.roadYes` | हाँ, जाता हूँ | Yes, I go |
| `mech.setup.roadNo` | नहीं, सिर्फ़ दुकान पर | No, only at my shop |
| `mech.setup.timingTitle` | दुकान कब तक खुली रहती है? | How long is your shop open? |
| `mech.setup.previewTitle` | ग्राहक आपको ऐसे देखेंगे | Customers will see you like this |
| `mech.setup.previewSub` | आपका नंबर सिर्फ़ कॉल या WhatsApp दबाने पर दिखेगा। | Your number shows only when someone taps Call or WhatsApp. |
| `mech.setup.finish` | दुकान जोड़ें | Add my shop |
| `err.landmark_has_number` | पहचान की जगह में मोबाइल नंबर न लिखें। | Please don't type a phone number in the landmark. |
| `err.need_vehicle` | कम से कम एक गाड़ी चुनें | Pick at least one vehicle |
| `err.need_work` | कम से कम एक काम चुनें | Pick at least one type of work |
| `err.not_available` | यह व्यक्ति अभी उपलब्ध नहीं है | This person is not available now |
| `err.bad_sort` | यह क्रम नहीं चल सकता | This sort order is not available |
| `mech.home.open` | आज दुकान खुली है | Shop is open today |
| `mech.home.closed` | आज दुकान बंद है | Shop is closed today |
| `mech.home.openSub` | ग्राहक आपको देख और कॉल कर सकते हैं | Customers can see and call you |
| `mech.home.closedSub` | अभी आप लिस्ट में नहीं दिखेंगे | You are hidden from the list now |
| `mech.home.openShort` | ग्राहक देख सकते हैं | Customers can see you |
| `mech.home.closedShort` | छिपे हुए | Hidden |
| `mech.home.openToast` | दुकान खुली — ग्राहक आपको देख सकते हैं | Shop open — customers can see you |
| `mech.home.closedToast` | दुकान बंद — आप लिस्ट में नहीं दिखेंगे | Shop closed — you are hidden from the list |
| `mech.home.week` | इस हफ़्ते | This week |
| `mech.home.views` | {{n}} लोगों ने दुकान देखी | {{n}} people viewed your shop |
| `mech.home.calls` | {{n}} लोगों ने कॉल या WhatsApp किया | {{n}} people called or messaged |
| `mech.home.cardTitle` | ग्राहक आपको ऐसे देखते हैं | Customers see you like this |
| `mech.home.edit` | बदलें | Edit |
| `mech.home.notListed` | आपकी दुकान लिस्ट में नहीं दिख रही। गाड़ी और काम चुनें। | Your shop is not in the list. Pick vehicles and work. |
| `mech.home.verifyTitle` | भरोसे का निशान पाएँ | Get the verified badge |
| `mech.home.verifySub` | दुकान के बोर्ड और अपनी फ़ोटो भेजें। जाँचे हुए मिस्त्री को ज़्यादा कॉल आते हैं। | Send a photo of your shop board and a selfie. Verified mechanics get more calls. |
| `mech.home.verifyBtn` | फ़ोटो भेजें | Send photos |
| `mech.home.tip` | दुकान बंद हो तो स्विच बंद कर दें, ताकि ग्राहक बेकार कॉल न करें। | Turn the switch off when the shop is closed, so customers don't call for nothing. |
| `mech.list.title` | पास के मिस्त्री | Mechanics near you |
| `mech.list.titleCity` | {{city}} के पास मिस्त्री | Mechanics near {{city}} |
| `mech.list.count` | मिस्त्री: {{n}} | Mechanics: {{n}} |
| `mech.list.found` | मिले: {{n}} | Found: {{n}} |
| `mech.list.emptyTitle` | अभी यहाँ कोई मिस्त्री नहीं | No mechanics here yet |
| `mech.list.emptyBody` | दूसरा शहर चुनें या दूरी बढ़ाएँ। जान-पहचान के मिस्त्री को ऐप पर बुलाएँ। | Pick another city or a bigger distance. Invite a mechanic you know. |
| `mech.list.emptyFilter` | इन फ़िल्टर से कोई मिस्त्री नहीं मिला | No mechanic matches these filters |
| `mech.list.moreSoon` | पुराने पार्ट्स और ट्रांसपोर्ट बुकिंग जल्द आ रहे हैं | Used parts and transport booking are coming soon |
| `mech.list.moreSoonBtn` | देखें | See |
| `mech.waMsg` | नमस्ते {{name}} जी, {{brand}} ऐप पर आपकी दुकान देखी। गाड़ी ठीक करानी है। | Hello {{name}}, I saw your shop on the {{brand}} app. I need my vehicle repaired. |
| `mech.card.open` | दुकान खुली | Open now |
| `mech.card.onRoad` | रास्ते में आकर गाड़ी ठीक करते हैं | Comes to fix vehicles on the road |
| `mech.card.onRoadShort` | रास्ते पर मदद | Roadside help |
| `mech.card.vehicles` | गाड़ियाँ | Vehicles |
| `mech.card.work` | काम | Work |
| `mech.card.timing` | समय | Timing |
| `mech.card.more` | +{{n}} | +{{n}} |
| `mech.card.fallbackName` | मिस्त्री | Mechanic |
| `sf.searchMechanics` | शहर, पिनकोड या दुकान का नाम | City, pincode or shop name |
| `sf.workType` | काम का प्रकार | Type of work |
| `sf.onRoad` | सिर्फ़ रास्ते पर मदद वाले | Only roadside help |
| `sf.showMechanics` | {{n}} मिस्त्री दिखाएँ | Show {{n}} mechanics |
| `pub.mechIn` | {{city}} में {{n}} मिस्त्री | {{n}} mechanics in {{city}} |
| `pub.mechReady` | {{n}} मिस्त्री ऐप पर | {{n}} mechanics on the app |
| `pub.mechTitleEmpty` | पास के मिस्त्री | Mechanics nearby |
| `pub.mechListSub` | गाड़ी खराब? पास के मिस्त्री को सीधे कॉल करें। | Vehicle broke down? Call a nearby mechanic directly. |
| `pub.callMechanic` | कॉल करें | Call |
| `pub.mechEmptyTitle` | अभी यहाँ कोई मिस्त्री नहीं | No mechanics here yet |
| `pub.mechEmptyBody` | दूसरा शहर चुनें। मिस्त्री हैं तो अपनी दुकान मुफ़्त जोड़ें। | Pick another city. Are you a mechanic? Add your shop for free. |
| `pub.mechJoinTitle` | आप मिस्त्री हैं? | Are you a mechanic? |
| `pub.mechJoinSub` | अपनी दुकान मुफ़्त जोड़ें। पास के ग्राहक सीधे कॉल करेंगे। | Add your shop for free. Nearby customers will call you directly. |
| `pub.mechJoinBtn` | दुकान जोड़ें | Add my shop |
| `pub.mechHow1` | शहर चुनें और काम का प्रकार चुनें | Pick your city and the type of work |
| `pub.mechHow2` | मोबाइल नंबर से लॉगिन करें | Log in with your mobile number |
| `pub.mechHow3` | मिस्त्री को सीधे कॉल या WhatsApp करें | Call or WhatsApp the mechanic directly |
| `admin.k.mechanics` | मिस्त्री | Mechanics |
| `admin.k.shopsOpen` | {{n}} दुकान खुली | {{n}} shops open |

Unused after this release (leave in place, harmless): `pub.mechTitle`, `pub.mechSub`, `pub.mech1-3`, `soonItem.mech.*`.

---

## 8. Tests (`api/tests`)

Pattern (see `conftest.py`, `test_drivers.py`): the `client` fixture runs the real app with a `FakeDB`.
`db.respond("<SQL substring>", row_or_rows)` queues ONE answer for the next query that contains the substring
(answers are used in order; queue again for a second query). Unmatched queries return no row. Assert on status, JSON
and `db.calls` (list of `(sql, params)`). Token: `H = {"Authorization": f"Bearer {make_token()}"}`. Profile row helper:
`ME(role, test)` as in `test_drivers.py`; `prow(role, **kw)` as in `test_setup.py`.

New file `api/tests/test_mechanics.py`:
1. `test_start_as_mechanic_creates_details` — `POST /me {role:"mechanic"}`; respond `insert into public.profiles` with a
   mechanic row; assert a call contains `insert into public.mechanic_details` and response `profile.role == "mechanic"`.
2. `test_role_cannot_change_to_mechanic` — insert returns role `driver`; `POST /me {role:"mechanic"}` → 409.
3. `test_mechanic_setup_finish` — `PUT /me/profile` with `mechanic` (vehicles, work_types, on_road, timing, landmark,
   `finish:true`) → 200; assert the upsert into `mechanic_details` has the work types; `business_name` kept.
4. `test_mechanic_finish_needs_work` — empty `work_types` with `finish:true` → 422 `{"detail":{"code":"need_work"}}`.
5. `test_landmark_with_phone_rejected` → 422 `landmark_has_number`.
6. `test_bad_work_type_rejected` — `work_types:["rocket"]` → 422.
7. `test_mechanic_cannot_list_mechanics` — viewer role mechanic, `GET /mechanics` → 403.
8. `test_list_filters_and_listed_rule` — viewer owner (test=True), `GET /mechanics?work_types=tyre,engine&onroad=true&vehicle=truck`;
   assert SQL has `m.is_open`, `p.role = 'mechanic'`, `m.work_types &&`, and params `test is True`,
   `work_types == ["tyre","engine"]`, `onroad is True`; response has no `phone` key.
9. `test_list_rejects_pay_sort` — `sort=pay` → 422.
10. `test_contact_mechanic_rate_limited` — reveal count 60 → 429 `too_many_contacts`.
11. `test_contact_mechanic_logs_event` — respond phone row; assert 200 `{"phone": …}` and an `insert into public.events`
    call whose params contain `mechanic_id`.
12. `test_contact_blocked_mechanic_404` — respond `from public.blocks` with a row → 404.
13. `test_open_switch_mechanic_only` — owner → 403; mechanic → 200 and upsert with `is_open`.
14. `test_public_mechanics_hide_private_fields` — respond rows incl. `name:"Raju Kumar"`; assert item name `"Raju K."`,
    no `id`, `photo_url`, `phone`; SQL contains `not p.is_test`.
15. `test_view_counts_only_for_owner_driver` — mechanic viewer → 204 and no `insert into public.profile_views` call.
16. `test_rate_mechanic_tags` (in `test_trust.py`) — owner rates mechanic with tag `fast` (in-touch row true) → 201;
    tag `pay` → 422 `bad_tag`; mechanic rater → 403 `not_allowed`.
17. `test_admin_users_filter_mechanic` (in `test_admin.py`) — `GET /admin/users?role=mechanic` → 200, params role `mechanic`.
18. `test_mechanic_can_start_verification` (in `test_trust.py` or new) — `_me` accepts mechanic; insert kind `mechanic_shop`.

---

## 9. Acceptance criteria

Mechanic
- [ ] Role screen: मिस्त्री tile works; a new number becomes `mechanic`; the same number can never become driver/owner (409).
- [ ] Setup: 5 short steps + preview, one question per screen, Hindi first, draft survives closing the app, Next
      disabled until valid, voice on name/shop.
- [ ] Home: open switch hides / shows the shop in lists within one refresh; this-week views + calls show; own card
      preview matches what customers see; verify nudge goes to `/verify` (shop board + selfie) and admin can approve.
- [ ] Mechanic cannot open posts, interests, history, rewards, invite, viewers, mechanics list (redirect to `/home`; API 403).

Owner / driver
- [ ] Tab मिस्त्री opens `/mechanics`; only open, set-up, non-blocked, same test-flag mechanics appear, nearest first.
- [ ] Search (city / pincode / shop name), vehicle row, work-type filter (any of), roadside, verified, place + distance,
      sort near / new / rating all work and are remembered on the device.
- [ ] Call / WhatsApp reveal the number only on tap, are logged (`contact_reveal`, `mechanic_id`) and count towards the
      same 60/day limit; WhatsApp opens with the Hindi message.
- [ ] Report and block work on mechanic cards; a blocked mechanic disappears from the list and cannot be contacted.
- [ ] Rate prompt can ask to rate a mechanic after a call, with mechanic tags.

Public
- [ ] `/mechanics` without login shows the real list (first name + initial, shop name, no photo / id / number); Call
      → login → logged-in `/mechanics`; "दुकान जोड़ें" → login with mechanic marked "आपके लिए".
- [ ] `/start` mechanic tile has no "जल्द" badge; `/parts`, `/transport` still show coming soon.

Admin
- [ ] Dashboard shows mechanics count + shops open; Users filter "मिस्त्री" works; block / verify / review work for mechanics.

CLAUDE.md §2 rules
- [ ] No phone number in any list, card, public JSON, share or search (search ignores digit runs).
- [ ] No price, ₹, fee or payment wording anywhere in the module (grep `₹|rupee|price|charge|fee|पैसा|रुपये` in new files).
- [ ] Ticks unchanged (`vz_tick` not edited; mechanics have `tick = null`); no points or Premium for mechanics.
- [ ] Every new text in both `hi.json` and `en.json`; no hard-coded strings.
- [ ] Every query filters by tenant; `mechanic_details` has `tenant_id`, RLS on, revoked from anon/authenticated.
- [ ] One phone number = one role (update CLAUDE.md §2.8 text to "driver, owner or mechanic").

CLAUDE.md §9 "before done"
- [ ] `cd api && pytest -q` green with the tests in §8.
- [ ] `cd web && npx tsc -b && npm run build` green.
- [ ] All new screens checked at 320 / 390 / 1280 px, light + dark; 48 px touch targets; no horizontal scroll;
      mechanic card stays short (one facts line, details behind "पूरी जानकारी").
- [ ] `0017_mechanics.sql` runs twice on a copy without errors; README §1 lists it.
- [ ] README: short "Mechanic module" section (what it does, go-live: run 0017). CLAUDE.md §8 table gets a
      "Mechanics" row (`routes/mechanics.py` · `pages/Mechanics.tsx, MechanicHome.tsx, SetupMechanic.tsx`).

---

## 10. Decisions taken (change any of them, Abhishek)

1. **Open switch = visibility.** Shop "बंद" hides the mechanic from all lists (like the driver "available" switch). It
   does not reset by itself every day.
2. **Full setup on first login** (5 short steps), not just name + place: a mechanic without vehicles and work types is
   useless in the list.
3. **8 work types**: engine, electrical, tyre/puncture, welding, AC, denting-painting, brake/clutch, service/oil. Work
   filter matches **any** picked type.
4. **Timing = 3 choices** (morning–evening, till late night, 24 hours); no weekly days or exact hours.
5. **Shop name** reuses `business_name`; **landmark** is an optional 80-character field shown on the card (no numbers).
6. **Mechanics only for owners and drivers**: mechanics don't see other mechanics, can't rate anyone, get no points,
   ticks or Premium in this release. Only the "Verified" badge (shop board + selfie, the owner flow — it was trivial).
7. **Public list** = same privacy as public drivers: first name + initial and shop name, no photo, no id; Call needs login.
8. **Contact limit** is shared: one 60/day counter across drivers, jobs and mechanics.
9. **Tabs**: owner/driver tab मिस्त्री → `/mechanics`; mechanics get होम · जल्द · प्रोफ़ाइल. The `/soon` page keeps parts,
   transport and the rest, reachable from the mechanic list footer and the mechanic tab bar.
10. **Profile views** reuse `profile_views`; mechanics see "this week" numbers on home but get no weekly push.
11. Owners/drivers still earn the existing `rating_given` points when they rate a mechanic (no new reward kinds).

## Open questions for Abhishek

1. Should the "आज दुकान खुली है" switch turn itself back **on** every morning (or ask the mechanic once a day by push),
   or stay as the mechanic left it (current spec)?
2. Is showing the **shop name and landmark** on the public no-login page OK (a shop is a business), or first name only?
3. Should closed shops still appear at the bottom as "आज बंद" instead of being hidden? (Helps while there are few mechanics.)
4. Any work type missing for your area (e.g. battery, JCB hydraulic, radiator)? The list is easy to extend later.
5. Should mechanics be added to **bulk import** (Excel) in the next release so you can pre-load local garages?
