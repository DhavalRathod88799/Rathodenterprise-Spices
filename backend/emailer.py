import asyncio
import logging
import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

import httpx
from fastapi import HTTPException

from email_guard import _assert_safe_email

logger = logging.getLogger(__name__)
# `or`, not a default= argument: the platform sets this to "" when it has no value.
EMAIL_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
EMAIL_FROM_NAME = "Rathod Enterprise"
EMAIL_REPLY_TO = None
BILLING_CODES = ("insufficient_credits", "integration_disabled", "daily_limit_reached")


def _send_via_smtp(*, to: list[str], subject: str, html: str, smtp_host: str, smtp_port: int, smtp_user: str, smtp_password: str) -> str:
    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = f"{EMAIL_FROM_NAME} <{smtp_user}>"
    msg["To"] = ", ".join(to)
    msg.attach(MIMEText(html, "html", "utf-8"))

    if smtp_port == 465:
        with smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=10) as server:
            server.login(smtp_user, smtp_password)
            server.sendmail(smtp_user, to, msg.as_string())
    else:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
            server.starttls()
            server.login(smtp_user, smtp_password)
            server.sendmail(smtp_user, to, msg.as_string())
    return "smtp-ok"


async def send_email(
    *,
    to: list[str],
    subject: str,
    html: str,
    idempotency_key: str | None = None,
    scan_creds: bool = False,
) -> str:
    """Send one email; `html` comes from a server-side template (G4). Returns the provider id."""
    _assert_safe_email(subject, html, scan_creds=scan_creds)

    # 0) Google Apps Script Web App (100% free, uses your own Gmail over HTTPS port 443 — no new websites, no SMTP block)
    gmail_webhook = (os.environ.get("GMAIL_WEBHOOK_URL") or "").strip()
    if gmail_webhook:
        secret = (os.environ.get("GMAIL_WEBHOOK_SECRET") or "").strip()
        payload = {"to": to, "subject": subject, "html": html, "secret": secret}
        async with httpx.AsyncClient(timeout=20, follow_redirects=True) as client:
            resp = await client.post(gmail_webhook, json=payload)
        if 200 <= resp.status_code < 300:
            try:
                data = resp.json()
                if data.get("ok") is False:
                    logger.error("Gmail webhook rejected: %s", data)
                    raise HTTPException(502, "Gmail webhook rejected the request")
            except ValueError:
                pass
            return "gmail-webhook-ok"
        logger.error("Gmail webhook failed: %s %s", resp.status_code, resp.text[:300])
        raise HTTPException(502, "Failed to send email via Google Apps Script")

    # 1) Preferred on Render Free Tier: Brevo HTTPS API (port 443 — never blocked by Render)
    brevo_key = (os.environ.get("BREVO_API_KEY") or "").strip()
    if brevo_key:
        sender_email = (os.environ.get("BREVO_SENDER_EMAIL") or os.environ.get("SMTP_USER") or "rathodenterprise07@gmail.com").strip()
        payload = {
            "sender": {"name": EMAIL_FROM_NAME, "email": sender_email},
            "to": [{"email": addr} for addr in to],
            "subject": subject,
            "htmlContent": html,
        }
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.post(
                "https://api.brevo.com/v3/smtp/email",
                headers={"api-key": brevo_key, "Content-Type": "application/json", "Accept": "application/json"},
                json=payload,
            )
        if 200 <= resp.status_code < 300:
            return resp.json().get("messageId", "brevo-ok")
        logger.error("Brevo send failed: %s %s", resp.status_code, resp.text[:300])
        raise HTTPException(502, "Failed to send email via Brevo")

    # 2) Alternative HTTPS API: Resend
    resend_key = (os.environ.get("RESEND_API_KEY") or "").strip()
    if resend_key:
        from_addr = (os.environ.get("RESEND_FROM") or f"{EMAIL_FROM_NAME} <onboarding@resend.dev>").strip()
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {resend_key}", "Content-Type": "application/json"},
                json={"from": from_addr, "to": to, "subject": subject, "html": html},
            )
        if 200 <= resp.status_code < 300:
            return resp.json().get("id", "resend-ok")
        logger.error("Resend send failed: %s %s", resp.status_code, resp.text[:300])
        raise HTTPException(502, "Failed to send email via Resend")

    # 3) Fallback: standard SMTP (note: Render Free Tier blocks outbound SMTP ports 25/465/587)
    smtp_user = (os.environ.get("SMTP_USER") or "").strip()
    smtp_password = (os.environ.get("SMTP_PASSWORD") or "").strip().replace(" ", "")
    if smtp_user and smtp_password:
        smtp_host = (os.environ.get("SMTP_HOST") or "smtp.gmail.com").strip()
        smtp_port = int((os.environ.get("SMTP_PORT") or "465").strip())
        try:
            return await asyncio.to_thread(
                _send_via_smtp,
                to=to,
                subject=subject,
                html=html,
                smtp_host=smtp_host,
                smtp_port=smtp_port,
                smtp_user=smtp_user,
                smtp_password=smtp_password,
            )
        except Exception as exc:
            logger.error("SMTP send failed: %s", exc)
            raise HTTPException(502, "Failed to send email via SMTP")

    # 4) Fallback: Emergent email proxy if configured
    key = os.environ.get("EMERGENT_EMAIL_KEY")
    if not key:
        raise HTTPException(503, "Email is not configured yet (set BREVO_API_KEY or RESEND_API_KEY)")
    payload = {"to": to, "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if EMAIL_REPLY_TO:
        payload["contact_email"] = EMAIL_REPLY_TO
    if idempotency_key:
        payload["idempotency_key"] = idempotency_key
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(f"{EMAIL_BASE.rstrip('/')}/api/v1/email/send",
                                 headers={"X-Email-Key": key}, json=payload)
    if resp.status_code == 202:
        return resp.json().get("id", "")
    try:
        err = resp.json()
    except ValueError:
        err = {}
    if err.get("code") in BILLING_CODES:
        logger.warning("Email paused: %s: %s", err.get("code"), err.get("message", ""))
        raise HTTPException(503, "Email is temporarily unavailable")
    if resp.status_code == 422:
        logger.warning("Email rejected: %s", err.get("error") or resp.text[:200])
        raise HTTPException(422, "This email could not be sent")
    if resp.status_code == 429:
        raise HTTPException(429, "Too many emails, try again in a few minutes")
    logger.error("Email send failed: %s %s", resp.status_code, resp.text[:200])
    raise HTTPException(502, "Failed to send email")
