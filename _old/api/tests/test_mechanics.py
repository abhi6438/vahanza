"""मिस्त्री (mechanic) module: role, setup, list, contact, views, open switch, public list."""
from conftest import make_token

H = {"Authorization": f"Bearer {make_token()}"}
UID = "11111111-1111-1111-1111-111111111111"
MID = "33333333-3333-3333-3333-333333333333"
ME = lambda role="owner", test=False: {"id": UID, "tenant_id": "vahanza", "role": role, "is_test": test, "blocked": False,
                                       "district": "Rewa", "location": None}
PLACE = {"district": "Rewa", "state": "Madhya Pradesh", "pincode": "486001", "lat": 24.53, "lng": 81.3}
SHOP = {"vehicles": ["truck", "bus", "truck"], "work_types": ["engine", "tyre"], "on_road": True, "timing": "late",
        "landmark": " Bypass,  near petrol pump "}


def prow(role="mechanic", **kw):
    return {"id": UID, "tenant_id": "vahanza", "role": role, "name": None, "business_name": None, "phone": "919876543210",
            "photo_url": None, "lang": "hi", "city": None, "district": None, "state": None, "pincode": None,
            "verified": False, "blocked": False, "setup_done": False, "created_at": None, **kw}


# ---------------------------------------------------------------- role + setup
def test_start_as_mechanic_creates_details(client, db):
    db.respond("from public.tenants", {"?column?": 1})
    db.respond("insert into public.profiles", prow())
    r = client.post("/api/v1/me", json={"role": "mechanic"}, headers=H)
    assert r.status_code == 200, r.text
    assert r.json()["profile"]["role"] == "mechanic"
    assert r.json()["mechanic"]["is_open"] is True
    assert any("insert into public.mechanic_details" in c[0] for c in db.calls)
    assert not any("driver_details" in c[0] for c in db.calls)


def test_role_cannot_change_to_mechanic(client, db):
    db.respond("from public.tenants", {"?column?": 1})
    db.respond("insert into public.profiles", prow("driver"))
    assert client.post("/api/v1/me", json={"role": "mechanic"}, headers=H).status_code == 409


def test_mechanic_cannot_change_to_owner(client, db):
    db.respond("from public.tenants", {"?column?": 1})
    db.respond("insert into public.profiles", prow("mechanic"))
    assert client.post("/api/v1/me", json={"role": "owner"}, headers=H).status_code == 409


def test_mechanic_setup_finish(client, db):
    db.respond("from public.profiles where id", prow())
    db.respond("update public.profiles set", prow(name="Raju Kumar", business_name="Raju Motor Garage", setup_done=True))
    db.respond("from public.mechanic_details where", {"vehicles": ["truck", "bus"], "work_types": ["engine", "tyre"],
                                                     "on_road": True, "timing": "late", "landmark": "Bypass, near petrol pump", "is_open": True})
    r = client.put("/api/v1/me/profile", headers=H, json={"name": "Raju Kumar", "business_name": "Raju Motor Garage",
                                                         "place": PLACE, "mechanic": SHOP, "finish": True})
    assert r.status_code == 200, r.text
    assert r.json()["mechanic"]["work_types"] == ["engine", "tyre"]
    upd = next(c for c in db.calls if "update public.profiles set" in c[0])
    assert upd[1][1] == "Raju Motor Garage"                 # shop name kept in business_name
    sql, params = next(c for c in db.calls if "insert into public.mechanic_details" in c[0])
    assert ["engine", "tyre"] in params and ["truck", "bus"] in params      # deduped
    assert "Bypass, near petrol pump" in params and "is_open" not in sql
    assert not any("reward_ledger" in c[0] for c in db.calls)


def test_mechanic_finish_needs_work(client, db):
    db.respond("from public.profiles where id", prow())
    r = client.put("/api/v1/me/profile", headers=H, json={"name": "Raju", "place": PLACE, "mechanic": {**SHOP, "work_types": []}, "finish": True})
    assert r.status_code == 422 and r.json() == {"detail": {"code": "need_work"}}


def test_mechanic_finish_needs_vehicle(client, db):
    db.respond("from public.profiles where id", prow())
    r = client.put("/api/v1/me/profile", headers=H, json={"name": "Raju", "place": PLACE, "mechanic": {**SHOP, "vehicles": []}, "finish": True})
    assert r.status_code == 422 and r.json()["detail"]["code"] == "need_vehicle"


def test_mechanic_draft_step_may_be_empty(client, db):
    db.respond("from public.profiles where id", prow())
    db.respond("update public.profiles set", prow(name="Raju"))
    r = client.put("/api/v1/me/profile", headers=H, json={"name": "Raju", "place": PLACE, "mechanic": {"vehicles": []}, "finish": False})
    assert r.status_code == 200, r.text


def test_landmark_with_phone_rejected(client, db):
    db.respond("from public.profiles where id", prow())
    r = client.put("/api/v1/me/profile", headers=H, json={"name": "Raju", "place": PLACE, "mechanic": {**SHOP, "landmark": "call 98765 43210"}})
    assert r.status_code == 422 and r.json()["detail"]["code"] == "landmark_has_number"


def test_bad_work_type_rejected(client, db):
    db.respond("from public.profiles where id", prow())
    r = client.put("/api/v1/me/profile", headers=H, json={"name": "Raju", "place": PLACE, "mechanic": {**SHOP, "work_types": ["rocket"]}})
    assert r.status_code == 422


def test_owner_business_name_not_dropped_and_driver_still_dropped(client, db):
    db.respond("from public.profiles where id", prow("driver"))
    db.respond("update public.profiles set", prow("driver"))
    client.put("/api/v1/me/profile", headers=H, json={"name": "Ramesh", "business_name": "X Firm", "place": PLACE})
    upd = next(c for c in db.calls if "update public.profiles set" in c[0])
    assert upd[1][1] is None


# ---------------------------------------------------------------- list
def test_mechanic_cannot_list_mechanics(client, db):
    db.respond("from public.profiles where id", ME("mechanic"))
    r = client.get("/api/v1/mechanics", headers=H)
    assert r.status_code == 403 and r.json()["detail"]["code"] == "role"


def test_list_filters_and_listed_rule(client, db):
    db.respond("from public.profiles where id", ME("owner", test=True))
    db.respond("from public.profiles p", [{"id": MID, "name": "Raju Kumar", "business_name": "Raju Motor Garage", "photo_url": None,
                                           "district": "Rewa", "state": "MP", "verified": True, "rating_avg": 4.5, "rating_count": 6,
                                           "last_seen_at": None, "distance_km": 3, "vehicles": ["truck"], "work_types": ["tyre"],
                                           "on_road": True, "timing": "late", "landmark": None, "phone": "919999999999", "total": 1}])
    r = client.get("/api/v1/mechanics", params={"work_types": "tyre,engine", "onroad": "true", "vehicle": "truck"}, headers=H)
    assert r.status_code == 200, r.text
    sql, params = next(c for c in db.calls if "from public.profiles p" in c[0])
    assert "m.is_open" in sql and "p.role = 'mechanic'" in sql and "m.work_types &&" in sql and "public.blocks" in sql
    assert params["test"] is True and params["work_types"] == ["tyre", "engine"] and params["onroad"] is True
    assert params["tenant"] == "vahanza" and params["vehicle"] == "truck"
    item = r.json()["items"][0]
    assert "phone" not in item and item["id"] == MID and r.json()["total"] == 1


def test_driver_can_list_mechanics(client, db):
    db.respond("from public.profiles where id", ME("driver"))
    db.respond("from public.profiles p", [])
    assert client.get("/api/v1/mechanics", headers=H).status_code == 200


def test_list_rejects_pay_sort(client, db):
    db.respond("from public.profiles where id", ME())
    r = client.get("/api/v1/mechanics", params={"sort": "pay"}, headers=H)
    assert r.status_code == 422 and r.json()["detail"]["code"] == "bad_sort"


def test_list_rejects_unknown_work_type(client, db):
    db.respond("from public.profiles where id", ME())
    assert client.get("/api/v1/mechanics", params={"work_types": "rocket"}, headers=H).status_code == 422


# ---------------------------------------------------------------- contact + view
def test_contact_mechanic_rate_limited(client, db):
    db.respond("from public.profiles where id", ME())
    db.respond("contact_reveal", {"n": 60})
    r = client.post(f"/api/v1/mechanics/{MID}/contact", headers=H, json={"via": "call"})
    assert r.status_code == 429 and r.json()["detail"]["code"] == "too_many_contacts"


def test_contact_mechanic_logs_event(client, db):
    db.respond("from public.profiles where id", ME("driver"))
    db.respond("contact_reveal", {"n": 3})
    db.respond("select p.phone", {"phone": "919999999999"})
    r = client.post(f"/api/v1/mechanics/{MID}/contact", headers=H, json={"via": "whatsapp"})
    assert r.status_code == 200 and r.json() == {"phone": "919999999999"}
    q = next(c for c in db.calls if "select p.phone" in c[0])
    assert "p.role = 'mechanic'" in q[0] and "vahanza" in q[1]
    ev = next(c for c in db.calls if "insert into public.events" in c[0])
    assert "mechanic_list" in ev[0] and ev[1][2].obj == {"mechanic_id": MID, "via": "whatsapp"}


def test_contact_blocked_mechanic_404(client, db):
    db.respond("from public.profiles where id", ME())
    db.respond("contact_reveal", {"n": 0})
    db.respond("from public.blocks", {"?column?": 1})
    r = client.post(f"/api/v1/mechanics/{MID}/contact", headers=H, json={"via": "call"})
    assert r.status_code == 404 and r.json()["detail"]["code"] == "not_available"


def test_mechanic_cannot_contact_mechanic(client, db):
    db.respond("from public.profiles where id", ME("mechanic"))
    assert client.post(f"/api/v1/mechanics/{MID}/contact", headers=H, json={"via": "call"}).status_code == 403


def test_view_counts_only_for_owner_driver(client, db):
    db.respond("from public.profiles where id", ME("mechanic"))
    assert client.post(f"/api/v1/mechanics/{MID}/view", headers=H).status_code == 204
    assert not any("insert into public.profile_views" in c[0] for c in db.calls)


def test_view_recorded_for_owner(client, db):
    db.respond("from public.profiles where id", ME("owner"))
    assert client.post(f"/api/v1/mechanics/{MID}/view", headers=H).status_code == 204
    sql, params = next(c for c in db.calls if "insert into public.profile_views" in c[0])
    assert "p.role = 'mechanic'" in sql and params == (UID, MID, "vahanza", False)


# ---------------------------------------------------------------- open switch + home numbers
def test_open_switch_mechanic_only(client, db):
    db.respond("from public.profiles where id", ME("owner"))
    assert client.patch("/api/v1/me/open", headers=H, json={"is_open": False}).status_code == 403
    db.respond("from public.profiles where id", ME("mechanic"))
    r = client.patch("/api/v1/me/open", headers=H, json={"is_open": False})
    assert r.status_code == 200 and r.json() == {"is_open": False}
    sql, params = next(c for c in db.calls if "insert into public.mechanic_details" in c[0])
    assert "is_open" in sql and params == (UID, "vahanza", False)


def test_my_shop_numbers(client, db):
    db.respond("from public.profiles where id", ME("mechanic"))
    db.respond("views_week", {"is_open": True, "setup_done": True, "filled": True, "views_week": 12, "calls_week": 3})
    r = client.get("/api/v1/me/shop", headers=H)
    assert r.json() == {"is_open": True, "views_week": 12, "calls_week": 3, "listed": True}


def test_my_shop_not_listed_when_closed(client, db):
    db.respond("from public.profiles where id", ME("mechanic"))
    db.respond("views_week", {"is_open": False, "setup_done": True, "filled": True, "views_week": 0, "calls_week": 0})
    assert client.get("/api/v1/me/shop", headers=H).json()["listed"] is False


# ---------------------------------------------------------------- public
def test_public_mechanics_hide_private_fields(client, db):
    db.respond("from public.profiles p", [{"name": "Raju Kumar", "business_name": "Raju Motor Garage", "district": "Rewa", "state": "MP",
                                           "verified": True, "rating_avg": 4.5, "rating_count": 6, "landmark": "Bypass",
                                           "vehicles": ["truck"], "work_types": ["engine"], "on_road": True, "timing": "late",
                                           "id": MID, "photo_url": "x", "phone": "919999999999", "total": 1}])
    r = client.get("/api/v1/public/mechanics", params={"place": "Rewa"})
    assert r.status_code == 200, r.text
    item = r.json()["items"][0]
    assert item["name"] == "Raju K." and item["business_name"] == "Raju Motor Garage"
    for k in ("id", "photo_url", "phone", "last_seen_at", "distance_km"):
        assert k not in item
    sql, params = next(c for c in db.calls if "from public.profiles p" in c[0])
    assert "not p.is_test" in sql and "m.is_open" in sql and "split_part(p.name" in sql and params["tenant"] == "vahanza"


def test_public_mechanics_reject_pay_sort(client, db):
    assert client.get("/api/v1/public/mechanics", params={"sort": "pay"}).status_code == 422


def test_public_mechanic_stats(client, db):
    db.respond("count(*) as mechanics", {"mechanics": 12, "mechanics_here": 6, "on_road": 4})
    r = client.get("/api/v1/public/mechanic-stats", params={"district": "Rewa"})
    assert r.json() == {"mechanics": 12, "mechanics_here": 6, "on_road": 4, "district": "Rewa"}


# ---------------------------------------------------------------- trust / verify / admin
def test_rate_mechanic_tags(client, db):
    db.respond("from public.profiles where id", ME("owner"))
    db.respond("from public.profiles where id = %s and tenant_id", {"id": MID, "role": "mechanic", "name": "Raju"})
    db.respond("as ok", {"ok": True, "worked": False})
    r = client.post("/api/v1/ratings", headers=H, json={"ratee_id": MID, "stars": 5, "tags": ["fast"]})
    assert r.status_code == 201, r.text
    touch = next(c for c in db.calls if "as ok" in c[0])
    assert "mechanic_id" in touch[0]

    db.respond("from public.profiles where id", ME("owner"))
    db.respond("from public.profiles where id = %s and tenant_id", {"id": MID, "role": "mechanic", "name": "Raju"})
    r = client.post("/api/v1/ratings", headers=H, json={"ratee_id": MID, "stars": 5, "tags": ["pay"]})
    assert r.status_code == 422 and r.json()["detail"]["code"] == "bad_tag"


def test_mechanic_cannot_rate(client, db):
    db.respond("from public.profiles where id", ME("mechanic"))
    r = client.post("/api/v1/ratings", headers=H, json={"ratee_id": MID, "stars": 5})
    assert r.status_code == 403 and r.json()["detail"]["code"] == "not_allowed"


def test_to_rate_includes_mechanic_calls(client, db):
    db.respond("from public.profiles where id", ME("driver"))
    assert client.get("/api/v1/me/to-rate", headers=H).status_code == 200
    sql = next(c[0] for c in db.calls if "with touched" in c[0])
    assert "props ? 'mechanic_id'" in sql


def test_mechanic_can_report_target(client, db):
    db.respond("from public.profiles where id", ME("owner"))
    db.respond("from public.profiles where id = %s and tenant_id", {"id": MID, "role": "mechanic", "name": "Raju"})
    r = client.post("/api/v1/reports", headers=H, json={"target_type": "profile", "target_id": MID, "reason": "fake"})
    assert r.status_code == 201
    q = next(c[0] for c in db.calls if "from public.profiles where id = %s and tenant_id" in c[0])
    assert "'mechanic'" in q


def test_mechanic_can_start_verification(client, db):
    db.respond("from public.profiles where id", {"id": UID, "tenant_id": "vahanza", "role": "mechanic", "blocked": False, "verified": False})
    assert client.get("/api/v1/me/verification", headers=H).status_code == 200
    from vz.routes.verify import KIND_BY_ROLE
    assert KIND_BY_ROLE["mechanic"] == "mechanic_shop"


def test_admin_users_filter_mechanic(client, db):
    db.respond("from public.profiles where id", {"id": UID, "tenant_id": "vahanza", "role": "admin", "blocked": False})
    r = client.get("/api/v1/admin/users", params={"role": "mechanic"}, headers=H)
    assert r.status_code == 200
    sql, params = next(c for c in db.calls if "limit 50 offset" in c[0])
    assert params["role"] == "mechanic" and "'mechanic'" in sql


def test_admin_stats_count_mechanics(client, db):
    db.respond("from public.profiles where id", {"id": UID, "tenant_id": "vahanza", "role": "admin", "blocked": False})
    db.respond("as mechanics", {"drivers": 1, "owners": 1, "mechanics": 4})
    db.respond("join public.mechanic_details", {"n": 2})
    r = client.get("/api/v1/admin/stats", headers=H)
    assert r.status_code == 200, r.text
    assert r.json()["users"]["mechanics"] == 4 and r.json()["users"]["mechanics_open"] == 2


def test_admin_verify_mechanic_gives_no_points(client, db):
    db.respond("from public.profiles where id", {"id": UID, "tenant_id": "vahanza", "role": "admin", "blocked": False})
    db.respond("returning verified, blocked, role", {"verified": True, "blocked": False, "role": "mechanic"})
    r = client.patch(f"/api/v1/admin/users/{MID}", headers=H, json={"verified": True})
    assert r.status_code == 200, r.text
    assert not any("reward_ledger" in c[0] for c in db.calls)
