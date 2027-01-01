import logging
import os
import time
import uuid
from collections import defaultdict, deque
from datetime import datetime, timezone
from html import escape

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request

from db import db
from emailer import EMAIL_FROM_NAME, send_email
from models.enquiry import ExportEnquiry

logger = logging.getLogger(__name__)
router = APIRouter()

# Owner alert recipient is server-side config only (never taken from the request)
NOTIFY_EMAIL = (os.environ.get("ENQUIRY_NOTIFY_EMAIL") or "").strip()

PRODUCT_NAMES = {
    "cumin-seeds": "Indian Cumin Seeds",
    "coriander-seeds": "Indian Coriander Seeds",
    "fennel-seeds": "Indian Fennel Seeds",
    "turmeric": "Indian Turmeric",
    "red-chilli": "Indian Red Chilli",
    "black-pepper": "Indian Black Pepper",
    "cardamom": "Green Cardamom",
    "fenugreek-seeds": "Indian Fenugreek Seeds",
    "mustard-seeds": "Indian Mustard Seeds",
    "other": "Other / Multiple",
}
ENQUIRY_LABELS = {
    "request_quote": "Request a Quote",
    "product_samples": "Request Product Samples",
    "whatsapp": "WhatsApp Enquiry",
    "general": "General Export Enquiry",
}

# Light in-memory throttle: max 8 enquiries per IP per 10 minutes
_THROTTLE_WINDOW_SECONDS = 600
_THROTTLE_MAX_HITS = 8
_MAX_TRACKED_IPS = 10000
_hits: dict[str, deque] = defaultdict(deque)


def _prune_hits(now: float) -> None:
    stale = [k for k, dq in _hits.items() if not dq or now - dq[-1] > _THROTTLE_WINDOW_SECONDS]
    for k in stale:
        _hits.pop(k, None)


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        # Use the rightmost hop appended by the trusted proxy rather than caller-spoofed leftmost values
        return forwarded.split(",")[-1].strip()
    return request.client.host if request.client else "unknown"


def _throttled(ip: str) -> bool:
    now = time.time()
    if len(_hits) > 200:
        _prune_hits(now)
    # Preserve unexpired per-IP counters at capacity: reject newly seen IPs instead of evicting active limits
    if ip not in _hits and len(_hits) >= _MAX_TRACKED_IPS:
        return True
    window = _hits[ip]
    while window and now - window[0] > _THROTTLE_WINDOW_SECONDS:
        window.popleft()
    if len(window) >= _THROTTLE_MAX_HITS:
        return True
    window.append(now)
    return False


def _build_notification(doc: dict) -> tuple[str, str]:
    products = ", ".join(PRODUCT_NAMES.get(p, p) for p in doc["products"])
    label = ENQUIRY_LABELS.get(doc["enquiryType"], doc["enquiryType"])
    rows = [
        ("Reference", doc["reference_id"]),
        ("Enquiry type", label),
        ("Customer name", doc["buyerName"]),
        ("Company", doc["companyName"]),
        ("Email", doc["businessEmail"]),
        ("Country", doc["country"]),
        ("Phone / WhatsApp", doc["contactNumber"]),
        ("Products", products),
        ("Quantity", doc["estimatedQuantity"]),
        ("Packaging", doc["preferredPackaging"]),
        ("Destination port", doc["destinationPort"]),
        ("Product form", doc.get("productForm") or "-"),
        ("Sample required", "Yes" if doc.get("sampleRequired") else "No"),
        ("Target market / use", doc.get("targetMarket") or "-"),
        ("Specifications", doc.get("qualitySpecifications") or "-"),
        ("Message", doc.get("additionalRequirements") or "-"),
        ("Received (UTC)", doc["created_at"]),
    ]
    cells = "".join(
        f'<tr><td style="padding:8px 12px;border-bottom:1px solid #EBE6DC;color:#3D5A47;'
        f'font-size:13px;width:160px;vertical-align:top"><strong>{escape(k)}</strong></td>'
        f'<td style="padding:8px 12px;border-bottom:1px solid #EBE6DC;color:#0A1F13;font-size:14px;'
        f'white-space:pre-wrap">{escape(str(v))}</td></tr>'
        for k, v in rows
    )
    mail = escape(doc["businessEmail"], quote=True)
    html = (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" '
        'style="background:#FBF9F5;font-family:Arial,sans-serif"><tr><td style="padding:24px">'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" '
        'style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #EBE6DC">'
        '<tr><td style="background:#0A1F13;padding:20px 24px;color:#D4AF37;font-size:18px">'
        f'<strong>New export enquiry: {escape(label)}</strong></td></tr>'
        f'<tr><td style="padding:16px 12px"><table role="presentation" width="100%" '
        f'cellpadding="0" cellspacing="0">{cells}</table></td></tr>'
        f'<tr><td style="padding:0 24px 20px"><a href="mailto:{mail}" '
        'style="display:inline-block;background:#D4AF37;color:#0A1F13;padding:10px 20px;'
        'text-decoration:none;font-weight:bold;font-size:14px">Reply to buyer</a></td></tr>'
        '<tr><td style="padding:16px 24px;border-top:1px solid #EBE6DC;font-size:12px;color:#888">'
        f'Sent by {escape(EMAIL_FROM_NAME)} website (International Import &amp; Export).'
        '</td></tr></table></td></tr></table>'
    )
    subject = f"New {label} - {doc['companyName']} ({doc['country']}) - {doc['reference_id']}"
    return subject, html


async def _notify_export_enquiry(doc: dict, reference_id: str) -> None:
    email_status = "not_configured"
    if NOTIFY_EMAIL:
        try:
            subject, html = _build_notification(doc)
            await send_email(
                to=[NOTIFY_EMAIL],
                subject=subject,
                html=html,
                idempotency_key=f"export-enquiry-{reference_id}",
                scan_creds=False,
            )
            email_status = "sent"
        except Exception as exc:  # noqa: BLE001 - logged, status stored on the record
            logger.error("Enquiry %s notification failed: %s", reference_id, exc)
            email_status = "failed"
    await db.export_enquiries.update_one(
        {"reference_id": reference_id}, {"$set": {"email_status": email_status}}
    )


@router.post("/export-enquiries")
async def submit_export_enquiry(enquiry: ExportEnquiry, request: Request, background_tasks: BackgroundTasks):
    """Stores an international buyer enquiry, then emails the owner in the background."""
    ip = _client_ip(request)
    if _throttled(ip):
        raise HTTPException(
            status_code=429,
            detail="Too many enquiries received. Please try again later or contact us on WhatsApp.",
        )

    doc = enquiry.model_dump(mode="json")
    doc.pop("website", None)
    submission_id = (doc.pop("submissionId", None) or "").strip() or None

    # Deduplicate retries from the same client submission
    if submission_id:
        existing = await db.export_enquiries.find_one({"submission_id": submission_id}, {"_id": 0, "reference_id": 1, "enquiryType": 1})
        if existing:
            return {
                "status": "ok",
                "reference_id": existing["reference_id"],
                "enquiryType": existing.get("enquiryType", doc["enquiryType"]),
                "message": "Your enquiry has already been received. Our export desk will respond shortly.",
            }

    reference_id = "RE-EX-" + uuid.uuid4().hex[:8].upper()
    doc["reference_id"] = reference_id
    if submission_id:
        doc["submission_id"] = submission_id
    doc["status"] = "new"
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    doc["client_ip"] = ip
    doc["email_status"] = "pending" if NOTIFY_EMAIL else "not_configured"
    await db.export_enquiries.insert_one(doc)

    # Reply immediately after saving so a slow email provider never causes a false timeout error
    if NOTIFY_EMAIL:
        background_tasks.add_task(_notify_export_enquiry, dict(doc), reference_id)

    return {
        "status": "ok",
        "reference_id": reference_id,
        "enquiryType": doc["enquiryType"],
        "message": (
            "Your enquiry has been received. Our export desk will respond to "
            "your business email within one to two working days."
        ),
    }
