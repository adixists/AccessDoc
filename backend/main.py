"""
AccessDoc — FastAPI Application Entry Point
"""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse

from config import settings
from database import init_db
from routers import documents, audio, bookmarks

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger("accessdoc")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle."""
    logger.info("🚀 AccessDoc API starting...")
    init_db()
    logger.info("✅ Database initialised")
    yield
    logger.info("AccessDoc API shutting down.")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered document accessibility engine — OCR → AI Classification → MURF TTS",
    lifespan=lifespan,
)

# ── CORS ───────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────
app.include_router(documents.router)
app.include_router(audio.router)
app.include_router(bookmarks.router)

# ── Static: serve generated audio files ───────────────────────
app.mount(
    "/storage",
    StaticFiles(directory=str(settings.BASE_DIR / "storage")),
    name="storage",
)


# ── Health check ───────────────────────────────────────────────
@app.get("/health", tags=["health"])
async def health():
    return {
        "status": "ok",
        "version": settings.APP_VERSION,
        "demo_mode": not bool(settings.GROQ_API_KEY or settings.MURF_API_KEY),
        "groq": bool(settings.GROQ_API_KEY),
        "murf": bool(settings.MURF_API_KEY),
    }


# ── Root ───────────────────────────────────────────────────────
@app.get("/", tags=["root"])
async def root():
    return {
        "name": "AccessDoc API",
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": "/health",
    }
