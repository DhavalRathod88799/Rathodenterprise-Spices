# Rathod Enterprise: International Import & Export website

Fire safety business fully REMOVED (user request). Site is exclusively an Indian spice / international trade company.

## Structure
/app/frontend (Vite + React 19 + Tailwind v3, green/gold design) · /app/backend (FastAPI + MongoDB). Flat files at /app root are the original upload (not served).

## Routes
/ (home) · /about (intro, vision & mission, #our-clients = buyer types only, #our-team = Rahul Rathod, Dhaval Rathod) · /international-trade (#sourcing-supply, #quality-packaging, #export-capabilities) · /our-products (9 spices; /our-spices redirects) · /spices/:slug · /request-quote · /contact · /admin/enquiries (private inbox, noindex)

## API (/api)
GET /health · POST /contact (saves contact_messages + emails owner, throttled) · POST /export-enquiries (saves export_enquiries + emails owner, reference RE-EX-XXXXXXXX, honeypot, throttle) · POST /admin/login · GET /admin/enquiries?status=all|new|handled · PATCH /admin/enquiries/{ref} {status}

## Config
- ENQUIRY_NOTIFY_EMAIL=dhavalrathod6452@gmail.com (backend/.env); email via Emergent managed email (EMERGENT_EMAIL_KEY, platform-managed).
- ADMIN_PASSWORD: platform secret set by the owner (never hardcoded). Admin tokens: HMAC-signed, 8h, 5 failed logins / 15 min lockout.
- WhatsApp +91 8200062720; additional +91 8799547872.

## Rules
No invented clients, certifications, prices, specs, capacity or export history. Former fire safety clients are NOT shown.

## Pending
Spice catalogue PDF (data extracted to backend/scripts/catalogue_data.json, generator not built yet).
