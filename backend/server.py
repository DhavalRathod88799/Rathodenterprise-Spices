import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.routing import APIRouter

from db import db
from routers.contact import router as contact_router
from routers.export_enquiries import router as export_enquiries_router
from routers.admin import router as admin_router

load_dotenv()

CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "*")

app = FastAPI(title="Rathod Enterprise API", version="1.0.0")

_origins = (
    ["*"]
    if CORS_ORIGINS.strip() == "*"
    else [o.strip() for o in CORS_ORIGINS.split(",") if o.strip()]
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# All endpoints live on api_router under /api
api_router = APIRouter(prefix="/api")


@api_router.get("/health")
async def health():
    """Readiness probe: verifies the API and the MongoDB connection."""
    try:
        await db.command("ping")
        db_status = "connected"
    except Exception:
        db_status = "unavailable"
    return {"status": "ok", "database": db_status}


api_router.include_router(contact_router)
api_router.include_router(export_enquiries_router)
api_router.include_router(admin_router)

# Must remain the last statement: routes registered after this are never served
app.include_router(api_router)
