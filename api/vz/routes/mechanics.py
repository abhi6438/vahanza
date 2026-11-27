"""मिस्त्री (mechanics): the list for owners / drivers, contact reveal, full-card views,
and the mechanic's own "shop open today" switch + this-week numbers.

Phone numbers are returned only by POST /mechanics/{id}/contact (logged, shared 60/day limit)."""
from fastapi import APIRouter, Depends, HTTPException, Query, Response
from psycopg.types.json import Jsonb
from pydantic import BaseModel

from ..auth import AuthUser, current_user
from .. import notify
from .. import search as S
from ..deps import get_db, tenant_id
from .drivers import MAX_REVEALS_PER_DAY, ContactBody, _viewer
from .trust import NOT_BLOCKED, is_blocked

router = APIRouter(tags=["mechanics"])
SEEKERS = ("owner", "driver", "admin", "super_admin")     # who can see / call mechanics


def _seeker(db, user: AuthUser, tenant: str) -> dict:
    me = _viewer(db, user, tenant)
    if me["role"] not in SEEKERS:
        raise HTTPException(403, {"code": "role"})
    return me


@router.get("/mechanics")
def list_mechanics(
    f: S.Common = Depends(S.common),
    mf: S.MechanicFilters = Depends(S.mechanic_filters),
    limit: int = Query(20, ge=1, le=50),
    offset: int = Query(0, ge=0, le=1000),
    user: AuthUser = Depends(current_user),
    db=Depends(get_db),
    tenant: str = Depends(tenant_id),
):
    """Mechanics near the owner / driver, nearest first (or newest / best rated). Only open, set-up shops
    with vehicles + work types. Test accounts see only test accounts."""
    me = _seeker(db, user, tenant)
    if f.sort == "pay":
        raise HTTPException(422, {"code": "bad_sort"})
    f.wheels = None
    f.resolve(db, me["district"], me["location"])
    near = """
          case when %(loc)s::extensions.geography is null then
            case when lower(p.district) = lower(%(district)s) then 0 else 1 end end,
          p.location operator(extensions.<->) %(loc)s::extensions.geography nulls last,
          p.verified desc, p.rating_avg desc nulls last, p.last_seen_at desc nulls last"""
    rows = db.execute(
        f"""
        select p.id, p.name, p.business_name, p.photo_url, p.district, p.state, p.verified,
               p.rating_avg, p.rating_count, p.last_seen_at,
               case when p.location is not null and %(loc)s::extensions.geography is not null
                    then round((extensions.st_distance(p.location, %(loc)s::extensions.geography) / 1000)::numeric)::int end
                 as distance_km,
               m.vehicles, m.work_types, m.on_road, m.timing, m.landmark,
               count(*) over () as total
        from public.profiles p
        join public.mechanic_details m on m.profile_id = p.id
        where p.tenant_id = %(tenant)s and {S.MECH_LISTED}
          and p.is_test = %(test)s and p.id <> %(me)s
          {S.mechanic_where()}
          and {NOT_BLOCKED.format(me='%(me)s', other='p.id')}
        order by {S.mechanic_order(f.sort, near)}
        limit %(limit)s offset %(offset)s
        """,
        f.params() | mf.params() | {"tenant": tenant, "test": me["is_test"], "me": user.id, "limit": limit, "offset": offset},
    ).fetchall() or []
    items, total, more = S.page(rows, limit, offset)
    out = []
    for r in items:
        out.append({
            "id": str(r["id"]), "name": r.get("name"), "business_name": r.get("business_name"), "photo_url": r.get("photo_url"),
            "district": r.get("district"), "state": r.get("state"), "landmark": r.get("landmark"),
            "verified": bool(r.get("verified")),
            "rating_avg": float(r["rating_avg"]) if r.get("rating_avg") is not None else None,
            "rating_count": int(r.get("rating_count") or 0), "distance_km": r.get("distance_km"),
            "last_seen_at": r["last_seen_at"].isoformat() if r.get("last_seen_at") else None,
            "vehicles": r.get("vehicles") or [], "work_types": r.get("work_types") or [],
            "on_road": bool(r.get("on_road")), "timing": r.get("timing"),
        })
    return {"items": out, "has_more": more, "total": total, "place": f.district if f.chosen else None}


@router.post("/mechanics/{mechanic_id}/contact")
def contact_mechanic(mechanic_id: str, body: ContactBody, user: AuthUser = Depends(current_user), db=Depends(get_db), tenant: str = Depends(tenant_id)):
    """The mechanic's number, only when the owner / driver taps Call / WhatsApp. Logged; same 60/day limit as drivers / jobs."""
    me = _seeker(db, user, tenant)
    used = db.execute(
        "select count(*) as n from public.events where user_id = %s and name = 'contact_reveal' and ts > now() - interval '1 day'",
        (user.id,),
    ).fetchone()
    if used and used["n"] >= MAX_REVEALS_PER_DAY:
        raise HTTPException(429, {"code": "too_many_contacts"})
    if is_blocked(db, user.id, mechanic_id):
        raise HTTPException(404, {"code": "not_available"})
    row = db.execute(
        """
        select p.phone from public.profiles p
        where p.id = %s and p.tenant_id = %s and p.role = 'mechanic' and p.setup_done and not p.blocked and p.is_test = %s
        """,
        (mechanic_id, tenant, me["is_test"]),
    ).fetchone()
    if not row or not row["phone"]:
        raise HTTPException(404, {"code": "not_available"})
    db.execute(
        "insert into public.events (tenant_id, user_id, anon_id, session_id, name, screen, props, ts, is_test) "
        "values (%s, %s, 'server', 'server', 'contact_reveal', 'mechanic_list', %s, now(), %s)",
        (tenant, user.id, Jsonb({"mechanic_id": mechanic_id, "via": body.via}), me["is_test"]),
    )
    return {"phone": row["phone"]}


def _record_view(db, tenant: str, viewer_id: str, mechanic_id: str, is_test: bool) -> None:
    db.execute(
        """
        insert into public.profile_views (tenant_id, driver_id, viewer_id)
        select p.tenant_id, p.id, %s from public.profiles p
        where p.id = %s and p.tenant_id = %s and p.role = 'mechanic' and p.is_test = %s
        on conflict do nothing
        """,
        (viewer_id, mechanic_id, tenant, is_test),
    )


@router.post("/mechanics/{mechanic_id}/view", status_code=204)
def view_mechanic(mechanic_id: str, user: AuthUser = Depends(current_user), db=Depends(get_db), tenant: str = Depends(tenant_id)):
    """An owner / driver opened the full card ("N people viewed your shop"). Never fails."""
    me = db.execute("select tenant_id, role, is_test, blocked from public.profiles where id = %s", (user.id,)).fetchone()
    if (me and me["tenant_id"] == tenant and not me["blocked"] and me["role"] in ("owner", "driver")
            and mechanic_id != user.id and not is_blocked(db, user.id, mechanic_id)):
        notify.safe(db, _record_view, tenant, user.id, mechanic_id, me["is_test"])
    return Response(status_code=204)


def _mechanic(db, user: AuthUser, tenant: str) -> dict:
    me = _viewer(db, user, tenant)
    if me["role"] != "mechanic":
        raise HTTPException(403, {"code": "role"})
    return me


class OpenBody(BaseModel):
    is_open: bool


@router.patch("/me/open")
def set_open(body: OpenBody, user: AuthUser = Depends(current_user), db=Depends(get_db), tenant: str = Depends(tenant_id)):
    """"आज दुकान खुली है" switch. Off = hidden from all mechanic lists."""
    _mechanic(db, user, tenant)
    db.execute(
        "insert into public.mechanic_details (profile_id, tenant_id, is_open, open_changed_at) values (%s, %s, %s, now()) "
        "on conflict (profile_id) do update set is_open = excluded.is_open, open_changed_at = now()",
        (user.id, tenant, body.is_open),
    )
    return {"is_open": body.is_open}


@router.get("/me/shop")
def my_shop(user: AuthUser = Depends(current_user), db=Depends(get_db), tenant: str = Depends(tenant_id)):
    """Mechanic home: open switch, people who viewed the shop / called this week, and whether the shop is listed."""
    _mechanic(db, user, tenant)
    row = db.execute(
        """
        select coalesce(m.is_open, true) as is_open, p.setup_done,
               coalesce(cardinality(m.vehicles), 0) > 0 and coalesce(cardinality(m.work_types), 0) > 0 as filled,
               (select count(distinct v.viewer_id) from public.profile_views v
                 where v.tenant_id = p.tenant_id and v.driver_id = p.id and v.day > current_date - 7) as views_week,
               (select count(distinct e.user_id) from public.events e
                 where e.tenant_id = p.tenant_id and e.name = 'contact_reveal' and e.props->>'mechanic_id' = p.id::text
                   and e.ts > now() - interval '7 days') as calls_week
        from public.profiles p left join public.mechanic_details m on m.profile_id = p.id
        where p.id = %s and p.tenant_id = %s
        """,
        (user.id, tenant),
    ).fetchone() or {}
    is_open = bool(row.get("is_open", True))
    return {
        "is_open": is_open,
        "views_week": int(row.get("views_week") or 0),
        "calls_week": int(row.get("calls_week") or 0),
        "listed": bool(row.get("setup_done")) and bool(row.get("filled")) and is_open,
    }
