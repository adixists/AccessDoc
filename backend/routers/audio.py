"""
Audio Router — stream final MP3/WAV, serve sync markers
"""
import os
import logging
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse, StreamingResponse
from sqlalchemy.orm import Session

from database import get_db
from models.document import Document, DocumentStatus
from schemas.document import SyncOut, SyncMarker
from services.classifier_service import simplify_text
from schemas.document import SimplifyRequest, SimplifyResponse

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["audio"])


# ── Stream audio ───────────────────────────────────────────────
@router.get("/audio/{document_id}/stream")
def stream_audio(document_id: str, db: Session = Depends(get_db)):
    """Stream the stitched MP3/WAV for a document."""
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if doc.status != DocumentStatus.ready:
        raise HTTPException(status_code=425, detail=f"Audio not ready yet (status: {doc.status})")
    if not doc.audio_path or not Path(doc.audio_path).exists():
        raise HTTPException(status_code=404, detail="Audio file missing")

    ext = Path(doc.audio_path).suffix.lower()
    media_type = "audio/mpeg" if ext == ".mp3" else "audio/wav"

    return FileResponse(
        path=doc.audio_path,
        media_type=media_type,
        filename=f"{doc.original_filename}.mp3",
        headers={"Accept-Ranges": "bytes"},
    )


# ── Karaoke sync markers ───────────────────────────────────────
@router.get("/audio/{document_id}/sync", response_model=SyncOut)
def get_sync_markers(document_id: str, db: Session = Depends(get_db)):
    """Get word-level timing markers for karaoke-mode sync."""
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    markers = []
    for section in doc.sections:
        markers.append(
            SyncMarker(
                section_id=section.id,
                section_type=section.section_type,
                tone=section.tone,
                text=section.raw_text,
                start_ms=section.start_time_ms,
                end_ms=section.end_time_ms,
            )
        )

    return SyncOut(
        document_id=document_id,
        total_duration_ms=doc.total_duration_ms,
        markers=markers,
    )


# ── Section audio (individual clip) ───────────────────────────
@router.get("/audio/section/{section_id}/stream")
def stream_section_audio(section_id: str, db: Session = Depends(get_db)):
    """Stream audio for a single section."""
    from models.document import DocumentSection
    section = db.query(DocumentSection).filter(DocumentSection.id == section_id).first()
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")
    if not section.audio_path or not Path(section.audio_path).exists():
        raise HTTPException(status_code=404, detail="Section audio not available")

    ext = Path(section.audio_path).suffix.lower()
    media_type = "audio/mpeg" if ext == ".mp3" else "audio/wav"
    return FileResponse(path=section.audio_path, media_type=media_type)


# ── Simplify text ──────────────────────────────────────────────
@router.post("/simplify", response_model=SimplifyResponse)
async def simplify_section(req: SimplifyRequest):
    """GPT-simplify a complex section's text."""
    simplified = await simplify_text(req.text, req.section_type)
    return SimplifyResponse(original=req.text, simplified=simplified)
