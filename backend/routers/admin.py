import csv
import hashlib
import hmac
import io
import os
import re
import time
from collections import Counter, defaultdict, deque
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Header, HTTPException, Request
from fastapi.responses import Response
from pydantic import BaseModel, Field

from db import db

router = APIRouter(prefix="/admin")

TOKEN_TTL_SECONDS = 8 * 3600
_FAIL_WINDOW = 900
_FAIL_MAX = 5
_GLOBAL_FAIL_MAX = 50
_MAX_TRACKED_IPS = 10000
_fails: dict[str, deque] = defaultdict(deque)
_global_fails: deque = deque()


def _prune_ip_map(store: dict[str, deque], now: float, window_seconds: int) -> None:
    stale = [k for k, dq in store.items() if not dq or now - dq[-1] > window_seconds]
    for k in stale:
        store.pop(k, None)


def _csv_safe(value) -> str:
    text = "" if value is None else str(value)
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


def _admin_username() -> str:
    return (os.environ.get("ADMIN_USERNAME") or "admin").strip()


def _admin_password() -> str:
    # Read at call time; set via Render Environment secrets (never stored in code)
    pw = (os.environ.get("ADMIN_PASSWORD") or "").strip()
    if not pw:
        raise HTTPException(503, "Admin access is not configured yet")
    return pw


def _sign(exp: int, user: str, pw: str) -> str:
    key = hashlib.sha256(f"rathod-admin:{user}:{pw}".encode()).digest()
    return hmac.new(key, str(exp).encode(), hashlib.sha256).hexdigest()


def _require_admin(authorization: str | None) -> None:
    user = _admin_username()
    pw = _admin_password()
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Not signed in")
    try:
        exp_s, sig = authorization[7:].split(".", 1)
        exp = int(exp_s)
    except ValueError:
        raise HTTPException(401, "Invalid session")
    if exp < time.time() or not hmac.compare_digest(sig, _sign(exp, user, pw)):
        raise HTTPException(401, "Session expired, please sign in again")


def _safe_search_filter(q: str | None, fields: list[str]) -> dict:
    term = (q or "").strip()
    if not term:
        return {}
    rx = re.escape(term)
    return {"$or": [{f: {"$regex": rx, "$options": "i"}} for f in fields]}


def _contact_status_query(status: str) -> dict:
    if status == "handled":
        return {"status": "handled"}
    if status == "new":
        return {"$or": [{"status": "new"}, {"status": {"$exists": False}}]}
    return {}


class LoginRequest(BaseModel):
    username: str = Field(default="admin", max_length=100)
    password: str = Field(min_length=1, max_length=200)


class EnquiryUpdate(BaseModel):
    status: Literal["new", "handled"] | None = None
    owner_note: str | None = Field(default=None, max_length=2000)


@router.post("/login")
async def admin_login(body: LoginRequest, request: Request):
    expected_user = _admin_username()
    pw = _admin_password()
    forwarded = request.headers.get("x-forwarded-for")
    ip = (forwarded.split(",")[-1].strip() if forwarded else (request.client.host if request.client else "unknown"))
    now = time.time()
    if len(_fails) > 200:
        _prune_ip_map(_fails, now, _FAIL_WINDOW)
    if ip not in _fails and len(_fails) >= _MAX_TRACKED_IPS:
        raise HTTPException(429, "Too many attempts. Try again in 15 minutes.")
    window = _fails[ip]
    while window and now - window[0] > _FAIL_WINDOW:
        window.popleft()
    while _global_fails and now - _global_fails[0] > _FAIL_WINDOW:
        _global_fails.popleft()
    if len(window) >= _FAIL_MAX or len(_global_fails) >= _GLOBAL_FAIL_MAX:
        raise HTTPException(429, "Too many attempts. Try again in 15 minutes.")

    user_ok = hmac.compare_digest(body.username.strip().lower().encode(), expected_user.lower().encode())
    pw_ok = hmac.compare_digest(body.password.encode(), pw.encode())
    if not (user_ok and pw_ok):
        window.append(now)
        _global_fails.append(now)
        raise HTTPException(401, "Incorrect username or password")

    window.clear()
    exp = int(now) + TOKEN_TTL_SECONDS
    return {"token": f"{exp}.{_sign(exp, expected_user, pw)}", "expires_at": exp, "username": expected_user}


@router.get("/stats")
async def get_stats(authorization: str | None = Header(None)):
    _require_admin(authorization)
    now_ym = datetime.now(timezone.utc).strftime("%Y-%m")

    enquiries = await db.export_enquiries.find({}, {"_id": 0, "status": 1, "created_at": 1, "products": 1, "country": 1}).to_list(2000)
    contacts_all = await db.contact_messages.count_documents({})
    contacts_handled = await db.contact_messages.count_documents({"status": "handled"})

    product_counts: Counter = Counter()
    country_counts: Counter = Counter()
    enq_new = 0
    enq_handled = 0
    enq_this_month = 0

    for item in enquiries:
        if item.get("status") == "handled":
            enq_handled += 1
        else:
            enq_new += 1
        if str(item.get("created_at") or "").startswith(now_ym):
            enq_this_month += 1
        for p in item.get("products") or []:
            product_counts[p] += 1
        country = (item.get("country") or "").strip()
        if country:
            country_counts[country] += 1

    return {
        "enquiries": {
            "total": len(enquiries),
            "new": enq_new,
            "handled": enq_handled,
            "this_month": enq_this_month,
        },
        "contacts": {
            "total": contacts_all,
            "new": max(0, contacts_all - contacts_handled),
            "handled": contacts_handled,
        },
        "top_products": [{"name": k, "count": v} for k, v in product_counts.most_common(5)],
        "top_countries": [{"name": k, "count": v} for k, v in country_counts.most_common(5)],
    }


@router.get("/enquiries")
async def list_enquiries(
    status: Literal["all", "new", "handled"] = "all",
    q: str = "",
    authorization: str | None = Header(None),
):
    _require_admin(authorization)
    clauses = []
    if status != "all":
        clauses.append({"status": status})
    search_clause = _safe_search_filter(
        q, ["reference_id", "buyerName", "companyName", "businessEmail", "country", "products", "owner_note"]
    )
    if search_clause:
        clauses.append(search_clause)
    query = {"$and": clauses} if len(clauses) > 1 else (clauses[0] if clauses else {})

    items = await db.export_enquiries.find(query, {"_id": 0, "client_ip": 0}).sort("created_at", -1).to_list(500)
    counts = {
        "all": await db.export_enquiries.count_documents({}),
        "new": await db.export_enquiries.count_documents({"status": "new"}),
        "handled": await db.export_enquiries.count_documents({"status": "handled"}),
    }
    return {"items": items, "counts": counts}


@router.patch("/enquiries/{reference_id}")
async def update_enquiry(reference_id: str, body: EnquiryUpdate, authorization: str | None = Header(None)):
    _require_admin(authorization)
    update: dict = {}
    if body.status is not None:
        update["status"] = body.status
        update["handled_at"] = datetime.now(timezone.utc).isoformat() if body.status == "handled" else None
    if body.owner_note is not None:
        update["owner_note"] = body.owner_note.strip()
    if not update:
        raise HTTPException(400, "No fields to update")
    res = await db.export_enquiries.update_one({"reference_id": reference_id}, {"$set": update})
    if res.matched_count == 0:
        raise HTTPException(404, "Enquiry not found")
    return {"status": "ok", "reference_id": reference_id, **update}


@router.delete("/enquiries/{reference_id}")
async def delete_enquiry(reference_id: str, authorization: str | None = Header(None)):
    _require_admin(authorization)
    res = await db.export_enquiries.delete_one({"reference_id": reference_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Enquiry not found")
    return {"status": "ok", "deleted": reference_id}


@router.get("/contacts")
async def list_contacts(
    status: Literal["all", "new", "handled"] = "all",
    q: str = "",
    authorization: str | None = Header(None),
):
    _require_admin(authorization)
    clauses = []
    sq = _contact_status_query(status)
    if sq:
        clauses.append(sq)
    search_clause = _safe_search_filter(q, ["name", "email", "phone", "message", "owner_note"])
    if search_clause:
        clauses.append(search_clause)
    query = {"$and": clauses} if len(clauses) > 1 else (clauses[0] if clauses else {})

    items = await db.contact_messages.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    for item in items:
        item.setdefault("status", "new")
    all_count = await db.contact_messages.count_documents({})
    handled_count = await db.contact_messages.count_documents({"status": "handled"})
    counts = {
        "all": all_count,
        "new": max(0, all_count - handled_count),
        "handled": handled_count,
    }
    return {"items": items, "counts": counts}


@router.patch("/contacts/{contact_id}")
async def update_contact(contact_id: str, body: EnquiryUpdate, authorization: str | None = Header(None)):
    _require_admin(authorization)
    update: dict = {}
    if body.status is not None:
        update["status"] = body.status
        update["handled_at"] = datetime.now(timezone.utc).isoformat() if body.status == "handled" else None
    if body.owner_note is not None:
        update["owner_note"] = body.owner_note.strip()
    if not update:
        raise HTTPException(400, "No fields to update")
    res = await db.contact_messages.update_one({"id": contact_id}, {"$set": update})
    if res.matched_count == 0:
        raise HTTPException(404, "Contact message not found")
    return {"status": "ok", "id": contact_id, **update}


@router.delete("/contacts/{contact_id}")
async def delete_contact(contact_id: str, authorization: str | None = Header(None)):
    _require_admin(authorization)
    res = await db.contact_messages.delete_one({"id": contact_id})
    if res.deleted_count == 0:
        raise HTTPException(404, "Contact message not found")
    return {"status": "ok", "deleted": contact_id}


@router.get("/export.csv")
async def export_csv(
    kind: Literal["enquiries", "contacts"] = "enquiries",
    authorization: str | None = Header(None),
):
    _require_admin(authorization)
    buf = io.StringIO()
    writer = csv.writer(buf)

    if kind == "enquiries":
        items = await db.export_enquiries.find({}, {"_id": 0, "client_ip": 0}).sort("created_at", -1).to_list(2000)
        writer.writerow([
            "Reference", "Status", "Created At (UTC)", "Enquiry Type",
            "Buyer Name", "Company", "Email", "Country", "Phone",
            "Products", "Quantity", "Packaging", "Destination Port",
            "Product Form", "Sample Required", "Target Market",
            "Specifications", "Message", "Email Status", "Owner Note",
        ])
        for e in items:
            writer.writerow([
                _csv_safe(e.get("reference_id", "")),
                _csv_safe(e.get("status", "new")),
                _csv_safe(e.get("created_at", "")),
                _csv_safe(e.get("enquiryType", "")),
                _csv_safe(e.get("buyerName", "")),
                _csv_safe(e.get("companyName", "")),
                _csv_safe(e.get("businessEmail", "")),
                _csv_safe(e.get("country", "")),
                _csv_safe(e.get("contactNumber", "")),
                _csv_safe(", ".join(e.get("products") or [])),
                _csv_safe(e.get("estimatedQuantity", "")),
                _csv_safe(e.get("preferredPackaging", "")),
                _csv_safe(e.get("destinationPort", "")),
                _csv_safe(e.get("productForm", "")),
                "Yes" if e.get("sampleRequired") else "No",
                _csv_safe(e.get("targetMarket", "")),
                _csv_safe(e.get("qualitySpecifications", "")),
                _csv_safe(e.get("additionalRequirements", "")),
                _csv_safe(e.get("email_status", "")),
                _csv_safe(e.get("owner_note", "")),
            ])
        filename = "rathod-enterprise-enquiries.csv"
    else:
        items = await db.contact_messages.find({}, {"_id": 0}).sort("created_at", -1).to_list(2000)
        writer.writerow(["ID", "Status", "Created At (UTC)", "Name", "Email", "Phone", "Message", "Email Status", "Owner Note"])
        for c in items:
            writer.writerow([
                _csv_safe(c.get("id", "")),
                _csv_safe(c.get("status", "new")),
                _csv_safe(c.get("created_at", "")),
                _csv_safe(c.get("name", "")),
                _csv_safe(c.get("email", "")),
                _csv_safe(c.get("phone", "")),
                _csv_safe(c.get("message", "")),
                _csv_safe(c.get("email_status", "")),
                _csv_safe(c.get("owner_note", "")),
            ])
        filename = "rathod-enterprise-contacts.csv"

    return Response(
        content=buf.getvalue().encode("utf-8-sig"),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
