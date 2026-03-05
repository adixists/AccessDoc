"""
Documents Router — upload, list, fetch, delete
"""
import os
import uuid
import shutil
import threading
import logging
from pathlib import Path
from typing import List

from fastapi import APIRouter, Depends, File, UploadFile, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session

from database import get_db
from models.document import Document, DocumentSection, DocumentStatus
from schemas.document import DocumentOut, DocumentListItem, StatusOut
from services.pipeline_service import run_pipeline
from config import settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/documents", tags=["documents"])

ALLOWED_EXTENSIONS = {
    ".pdf", ".docx", ".doc", ".txt",
    ".png", ".jpg", ".jpeg", ".tiff", ".bmp",
    ".xlsx", ".xls",
    ".pptx", ".ppt",
}
FILE_TYPE_MAP = {
    ".pdf": "pdf",
    ".docx": "docx",
    ".doc": "docx",
    ".txt": "txt",
    ".png": "image",
    ".jpg": "image",
    ".jpeg": "image",
    ".tiff": "image",
    ".bmp": "image",
    ".xlsx": "xlsx",
    ".xls": "xlsx",
    ".pptx": "pptx",
    ".ppt": "pptx",
}


# ── Upload ─────────────────────────────────────────────────────
@router.post("/upload", response_model=StatusOut, status_code=202)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Upload a document and start the processing pipeline."""
    suffix = Path(file.filename).suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{suffix}' not supported. Allowed: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    doc_id = str(uuid.uuid4())
    safe_filename = f"{doc_id}{suffix}"
    dest = settings.UPLOAD_DIR / safe_filename

    # Save file to disk
    try:
        with dest.open("wb") as f:
            content = await file.read()
            f.write(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File save failed: {e}")

    file_size = dest.stat().st_size
    file_type = FILE_TYPE_MAP.get(suffix, "pdf")

    # Create DB record
    doc = Document(
        id=doc_id,
        filename=safe_filename,
        original_filename=file.filename,
        file_path=str(dest),
        file_type=file_type,
        file_size_bytes=file_size,
        status=DocumentStatus.uploaded,
        status_message="File received. Starting pipeline...",
        progress=0,
    )
    db.add(doc)
    db.commit()

    # Spawn pipeline in background thread (non-blocking)
    def _run():
        from database import SessionLocal
        bg_db = SessionLocal()
        try:
            run_pipeline(doc_id, bg_db)
        finally:
            bg_db.close()

    thread = threading.Thread(target=_run, daemon=True)
    thread.start()

    return StatusOut(
        id=doc_id,
        status=DocumentStatus.uploaded,
        status_message="File received. Starting pipeline...",
        progress=0,
        total_sections=0,
        audio_url=None,
        total_duration_ms=0,
    )


# ── Status polling ─────────────────────────────────────────────
@router.get("/{document_id}/status", response_model=StatusOut)
def get_status(document_id: str, db: Session = Depends(get_db)):
    doc = _get_doc_or_404(db, document_id)
    return StatusOut(
        id=doc.id,
        status=doc.status,
        status_message=doc.status_message,
        progress=doc.progress,
        total_sections=doc.total_sections,
        audio_url=doc.audio_url,
        total_duration_ms=doc.total_duration_ms,
    )


# ── Get full document ──────────────────────────────────────────
@router.get("/{document_id}", response_model=DocumentOut)
def get_document(document_id: str, db: Session = Depends(get_db)):
    doc = _get_doc_or_404(db, document_id)
    return doc


# ── List documents ─────────────────────────────────────────────
@router.get("/", response_model=List[DocumentListItem])
def list_documents(skip: int = 0, limit: int = 20, db: Session = Depends(get_db)):
    docs = (
        db.query(Document)
        .order_by(Document.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return docs


# ── Delete ─────────────────────────────────────────────────────
@router.delete("/{document_id}")
def delete_document(document_id: str, db: Session = Depends(get_db)):
    doc = _get_doc_or_404(db, document_id)

    # Delete files
    for path in [doc.file_path, doc.audio_path]:
        if path and Path(path).exists():
            try:
                os.remove(path)
            except Exception:
                pass

    # Delete per-section audio
    for section in doc.sections:
        if section.audio_path and Path(section.audio_path).exists():
            try:
                os.remove(section.audio_path)
            except Exception:
                pass

    db.delete(doc)
    db.commit()
    return {"message": "Document deleted", "id": document_id}


def _get_doc_or_404(db: Session, document_id: str) -> Document:
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc
