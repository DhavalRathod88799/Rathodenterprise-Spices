import hashlib
import hmac
import os
import time
from collections import defaultdict, deque
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Header, HTTPException, Request
from pydantic import BaseModel, Field

from db import db

router = APIRouter(prefix="/admin")

TOKEN_TTL_SECONDS = 8 * 3600
_FAIL_WINDOW = 900
_FAIL_MAX = 5
_fails: dict[str, deque] = defaultdict(deque)


def _admin_password() -> str:
    # Read at call time; set via the platform's secure secrets (never in frontend code)
    pw = (os.environ.get("ADMIN_PASSWORD") or "").strip()
    if not pw:
        raise HTTPException(503, "Admin access is not configured yet")
    return pw


def _sign(exp: int, pw: str) -> str:
    key = hashlib.sha256(("rathod-admin:" + pw).encode()).digest()
    return hmac.new(key, str(exp).encode(), hashlib.sha256).hexdigest()


def _require_admin(authorization: str | None) -> None:
    pw = _admin_password()
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Not signed in")
    try:
        exp_s, sig = authorization[7:].split(".", 1)
        exp = int(exp_s)
    except ValueError:
        raise HTTPException(401, "Invalid session")
    if exp < time.time() or not hmac.compare_digest(sig, _sign(exp, pw)):
        raise HTTPException(401, "Session expired, please sign in again")


class LoginRequest(BaseModel):
    password: str = Field(min_length=1, max_length=200)


class StatusUpdate(BaseModel):
    status: Literal["new", "handled"]


@router.post("/login")
async def admin_login(body: LoginRequest, request: Request):
    pw = _admin_password()
    ip = (request.headers.get("x-forwarded-for") or (request.client.host if request.client else "")).split(",")[0].strip()
    window = _fails[ip]
    now = time.time()
    while window and now - window[0] > _FAIL_WINDOW:
        window.popleft()
    if len(window) >= _FAIL_MAX:
        raise HTTPException(429, "Too many attempts. Try again in 15 minutes.")
    if not hmac.compare_digest(body.password.encode(), pw.encode()):
        window.append(now)
        raise HTTPException(401, "Incorrect password")
    window.clear()
    exp = int(now) + TOKEN_TTL_SECONDS
    return {"token": f"{exp}.{_sign(exp, pw)}", "expires_at": exp}


@router.get("/enquiries")
async def list_enquiries(status: Literal["all", "new", "handled"] = "all", authorization: str | None = Header(None)):
    _require_admin(authorization)
    query = {} if status == "all" else {"status": status}
    items = await db.export_enquiries.find(query, {"_id": 0, "client_ip": 0}).sort("created_at", -1).to_list(500)
    counts = {
        "all": await db.export_enquiries.count_documents({}),
        "new": await db.export_enquiries.count_documents({"status": "new"}),
        "handled": await db.export_enquiries.count_documents({"status": "handled"}),
    }
    return {"items": items, "counts": counts}


@router.patch("/enquiries/{reference_id}")
async def update_enquiry(reference_id: str, body: StatusUpdate, authorization: str | None = Header(None)):
    _require_admin(authorization)
    update = {"status": body.status, "handled_at": datetime.now(timezone.utc).isoformat() if body.status == "handled" else None}
    res = await db.export_enquiries.update_one({"reference_id": reference_id}, {"$set": update})
    if res.matched_count == 0:
        raise HTTPException(404, "Enquiry not found")
    return {"status": "ok", "reference_id": reference_id, "new_status": body.status}
