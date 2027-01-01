import logging
import os
import uuid
from datetime import datetime, timezone
from html import escape

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request

from db import db
from emailer import EMAIL_FROM_NAME, send_email
from models.enquiry import ContactMessage
from routers.export_enquiries import _client_ip, _throttled

logger = logging.getLogger(__name__)
router = APIRouter()


async def _notify_contact(doc: dict, notify: str) -> None:
    rows = "".join(
        f'<tr><td style="padding:8px 12px;color:#3D5A47;font-size:13px;width:120px"><strong>{escape(k)}</strong></td>'
        f'<td style="padding:8px 12px;color:#0A1F13;font-size:14px;white-space:pre-wrap">{escape(v)}</td></tr>'
        for k, v in [("Name", doc["name"]), ("Email", doc["email"]), ("Phone", doc["phone"]), ("Message", doc["message"])]
    )
    html = (
        '<table role="presentation" width="100%" style="font-family:Arial,sans-serif;background:#FBF9F5"><tr><td style="padding:24px">'
        '<table role="presentation" width="100%" style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #EBE6DC">'
        '<tr><td style="background:#0A1F13;color:#D4AF37;padding:18px 24px;font-size:18px"><strong>New website message</strong></td></tr>'
        f'<tr><td style="padding:12px"><table role="presentation" width="100%">{rows}</table></td></tr>'
        f'<tr><td style="padding:14px 24px;font-size:12px;color:#888;border-top:1px solid #EBE6DC">Sent by {escape(EMAIL_FROM_NAME)} website contact form.</td></tr>'
        '</table></td></tr></table>'
    )
    status = "failed"
    try:
        await send_email(
            to=[notify],
            subject=f"New website message from {doc['name']}",
            html=html,
            idempotency_key=f"contact-{doc['id']}",
            scan_creds=False,
        )
        status = "sent"
    except Exception as exc:  # noqa: BLE001
        logger.error("Contact notification failed: %s", exc)
    await db.contact_messages.update_one({"id": doc["id"]}, {"$set": {"email_status": status}})


@router.post("/contact")
async def submit_contact(message: ContactMessage, request: Request, background_tasks: BackgroundTasks):
    """Receives the website Contact Us form, stores it, and alerts the owner in the background."""
    if _throttled(_client_ip(request)):
        raise HTTPException(429, "Too many messages. Please try again later or contact us on WhatsApp.")
    notify = (os.environ.get("ENQUIRY_NOTIFY_EMAIL") or "").strip()
    doc = message.model_dump()
    doc.pop("website", None)
    doc["id"] = str(uuid.uuid4())
    doc["status"] = "new"
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    doc["email_status"] = "pending" if notify else "not_configured"
    await db.contact_messages.insert_one(doc)

    if notify:
        background_tasks.add_task(_notify_contact, dict(doc), notify)

    return {"status": "ok", "id": doc["id"], "message": "Thank you for contacting us. We'll get back to you soon."}
