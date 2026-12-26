import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

# Load backend/.env (explicit path so it works regardless of process cwd)
load_dotenv(Path(__file__).resolve().parent / ".env")

MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "rathod_enterprise")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]
