"""
Pipeline Orchestrator
---------------------
Manages the full document processing pipeline:
  uploaded → processing → classifying → generating → stitching → ready

Called in a background thread so the upload endpoint returns immediately.
"""
import logging
import traceback
from sqlalchemy.orm import Session

from models.document import Document, DocumentSection, DocumentStatus
from services.ocr_service import extract_text, chunk_text
from services.classifier_service import classify_section
from services.murf_service import generate_audio
from services.audio_service import stitch_audio
from config import settings

logger = logging.getLogger(__name__)


def _set_status(db: Session, doc: Document, status: str, message: str = "", progress: int = 0):
    doc.status = status
    doc.status_message = message
    doc.progress = progress
    db.commit()


def run_pipeline(document_id: str, db: Session):
    """
    Full pipeline. Runs synchronously — call from a background thread.
    """
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        logger.error(f"Document {document_id} not found")
        return

    try:
        # ── Stage 1: OCR ───────────────────────────────────────
        _set_status(db, doc, DocumentStatus.processing, "Parsing document...", 10)
        logger.info(f"[{document_id}] OCR start: {doc.file_path}")

        raw_text = extract_text(doc.file_path, doc.file_type)
        if not raw_text or not raw_text.strip():
            raise ValueError("No text could be extracted from the document.")

        doc.raw_text = raw_text
        db.commit()

        # ── Stage 2: Chunk ─────────────────────────────────────
        _set_status(db, doc, DocumentStatus.processing, "Chunking sections...", 22)
        chunks = chunk_text(raw_text, max_chars=800)
        if not chunks:
            raise ValueError("No meaningful text sections found.")
        logger.info(f"[{document_id}] {len(chunks)} chunks")

        # ── Stage 3: Classify ──────────────────────────────────
        _set_status(db, doc, DocumentStatus.classifying, "Classifying sections...", 35)
        sections = []
        for i, chunk in enumerate(chunks):
            classification = classify_section(chunk)
            section = DocumentSection(
                document_id=document_id,
                order_index=i,
                raw_text=chunk,
                section_type=classification.get("section_type", "general"),
                tone=classification.get("tone", "neutral"),
                murf_voice_id=classification.get("voice_id", "en-US-natalie"),
                murf_speed=classification.get("speed", 1.0),
                murf_pitch=classification.get("pitch", 0),
            )
            db.add(section)
            sections.append(section)

        db.commit()
        db.refresh(doc)
        doc.total_sections = len(sections)
        db.commit()

        # ── Stage 4: TTS per section ───────────────────────────
        _set_status(db, doc, DocumentStatus.generating, "Generating audio narration...", 50)
        clips = []  # (file_path, duration_ms)

        for idx, section in enumerate(sections):
            progress = 50 + int((idx / len(sections)) * 35)
            _set_status(db, doc, DocumentStatus.generating,
                        f"Narrating section {idx + 1} of {len(sections)}...", progress)

            text_to_narrate = section.raw_text
            audio_path, duration_ms = generate_audio(
                text=text_to_narrate,
                section_id=section.id,
                voice_id=section.murf_voice_id or "en-US-natalie",
                speed=section.murf_speed,
                pitch=section.murf_pitch,
            )
            section.audio_path = audio_path
            section.duration_ms = duration_ms
            db.commit()
            clips.append((audio_path, duration_ms))

        # ── Stage 5: Stitch ────────────────────────────────────
        _set_status(db, doc, DocumentStatus.stitching, "Stitching audio...", 88)
        final_path, total_ms, start_offsets = stitch_audio(clips)

        # Update timing offsets on sections
        for idx, section in enumerate(sections):
            if idx < len(start_offsets):
                section.start_time_ms = start_offsets[idx]
                section.end_time_ms = start_offsets[idx] + section.duration_ms

        doc.audio_path = final_path
        doc.audio_url = f"/api/audio/{document_id}/stream"
        doc.total_duration_ms = total_ms
        _set_status(db, doc, DocumentStatus.ready, "Ready to listen!", 100)
        logger.info(f"[{document_id}] Pipeline complete: {total_ms}ms total audio")

    except Exception as e:
        logger.error(f"[{document_id}] Pipeline failed: {e}\n{traceback.format_exc()}")
        _set_status(db, doc, DocumentStatus.failed, str(e), 0)
