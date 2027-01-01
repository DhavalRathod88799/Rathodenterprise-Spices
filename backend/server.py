import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.routing import APIRouter

from db import db
from routers.contact import router as contact_router
from routers.export_enquiries import router as export_enquiries_router
from routers.admin import router as admin_router

load_dotenv()

CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "*")
ENABLE_API_DOCS = os.environ.get("ENABLE_API_DOCS", "false").strip().lower() == "true"

app = FastAPI(
    title="Rathod Enterprise API",
    version="1.0.0",
    docs_url="/docs" if ENABLE_API_DOCS else None,
    redoc_url="/redoc" if ENABLE_API_DOCS else None,
    openapi_url="/openapi.json" if ENABLE_API_DOCS else None,
)

_origins = (
    ["*"]
    if CORS_ORIGINS.strip() == "*"
    else [o.strip() for o in CORS_ORIGINS.split(",") if o.strip()]
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

# All endpoints live on api_router under /api
api_router = APIRouter(prefix="/api")


@api_router.get("/health")
async def health():
    """Readiness probe: verifies the API and the MongoDB connection."""
    try:
        await db.command("ping")
        return {"status": "ok", "database": "connected"}
    except Exception:
        return JSONResponse(status_code=503, content={"status": "error", "database": "unavailable"})


api_router.include_router(contact_router)
api_router.include_router(export_enquiries_router)
api_router.include_router(admin_router)

# Must remain the last statement: routes registered after this are never served
app.include_router(api_router)
