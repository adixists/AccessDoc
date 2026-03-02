import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Text, DateTime, Float, ForeignKey, Enum
from sqlalchemy.orm import relationship
import enum
from database import Base


def gen_uuid():
    return str(uuid.uuid4())


# ── Enums ──────────────────────────────────────────────────────
class DocumentStatus(str, enum.Enum):
    uploaded = "uploaded"
    processing = "processing"
    classifying = "classifying"
    generating = "generating"
    stitching = "stitching"
    ready = "ready"
    failed = "failed"


class SectionType(str, enum.Enum):
    warning = "warning"
    info = "info"
    summary = "summary"
    instruction = "instruction"
    legal = "legal"
    header = "header"
    data = "data"
    general = "general"


class ToneType(str, enum.Enum):
    urgent = "urgent"
    calm = "calm"
    authoritative = "authoritative"
    warm = "warm"
    neutral = "neutral"
    formal = "formal"


# ── Document ───────────────────────────────────────────────────
class Document(Base):
    __tablename__ = "documents"

    id = Column(String, primary_key=True, default=gen_uuid)
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    file_type = Column(String, nullable=False)          # pdf / docx / image
    file_size_bytes = Column(Integer, default=0)
    status = Column(String, default=DocumentStatus.uploaded)
    status_message = Column(String, default="")
    progress = Column(Integer, default=0)               # 0-100

    total_sections = Column(Integer, default=0)
    audio_url = Column(String, nullable=True)
    audio_path = Column(String, nullable=True)
    total_duration_ms = Column(Integer, default=0)
    raw_text = Column(Text, nullable=True)              # full extracted text

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    sections = relationship("DocumentSection", back_populates="document",
                            cascade="all, delete-orphan", order_by="DocumentSection.order_index")
    bookmarks = relationship("Bookmark", back_populates="document",
                             cascade="all, delete-orphan")


# ── Document Section ───────────────────────────────────────────
class DocumentSection(Base):
    __tablename__ = "document_sections"

    id = Column(String, primary_key=True, default=gen_uuid)
    document_id = Column(String, ForeignKey("documents.id"), nullable=False)
    order_index = Column(Integer, nullable=False)

    raw_text = Column(Text, nullable=False)
    simplified_text = Column(Text, nullable=True)       # GPT-simplified version

    section_type = Column(String, default=SectionType.general)
    tone = Column(String, default=ToneType.neutral)
    murf_voice_id = Column(String, nullable=True)       # e.g. "en-US-natalie"
    murf_speed = Column(Float, default=1.0)
    murf_pitch = Column(Integer, default=0)

    audio_path = Column(String, nullable=True)
    start_time_ms = Column(Integer, default=0)
    end_time_ms = Column(Integer, default=0)
    duration_ms = Column(Integer, default=0)

    document = relationship("Document", back_populates="sections")


# ── Bookmark ───────────────────────────────────────────────────
class Bookmark(Base):
    __tablename__ = "bookmarks"

    id = Column(String, primary_key=True, default=gen_uuid)
    document_id = Column(String, ForeignKey("documents.id"), nullable=False)
    section_id = Column(String, ForeignKey("document_sections.id"), nullable=True)
    label = Column(String, nullable=False)
    timestamp_ms = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    document = relationship("Document", back_populates="bookmarks")
    section = relationship("DocumentSection")
