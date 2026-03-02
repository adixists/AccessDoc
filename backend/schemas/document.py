from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


# ── Section ────────────────────────────────────────────────────
class SectionBase(BaseModel):
    raw_text: str
    simplified_text: Optional[str] = None
    section_type: str = "general"
    tone: str = "neutral"
    murf_voice_id: Optional[str] = None
    murf_speed: float = 1.0
    murf_pitch: int = 0
    order_index: int = 0
    start_time_ms: int = 0
    end_time_ms: int = 0
    duration_ms: int = 0


class SectionOut(SectionBase):
    id: str
    document_id: str
    audio_path: Optional[str] = None

    class Config:
        from_attributes = True


# ── Bookmark ───────────────────────────────────────────────────
class BookmarkCreate(BaseModel):
    document_id: str
    section_id: Optional[str] = None
    label: str
    timestamp_ms: int = 0


class BookmarkOut(BookmarkCreate):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── Document ───────────────────────────────────────────────────
class DocumentOut(BaseModel):
    id: str
    filename: str
    original_filename: str
    file_type: str
    file_size_bytes: int
    status: str
    status_message: str
    progress: int
    total_sections: int
    audio_url: Optional[str] = None
    total_duration_ms: int
    created_at: datetime
    sections: List[SectionOut] = []

    class Config:
        from_attributes = True


class DocumentListItem(BaseModel):
    id: str
    original_filename: str
    file_type: str
    status: str
    progress: int
    total_sections: int
    total_duration_ms: int
    created_at: datetime

    class Config:
        from_attributes = True


class StatusOut(BaseModel):
    id: str
    status: str
    status_message: str
    progress: int
    total_sections: int
    audio_url: Optional[str] = None
    total_duration_ms: int


# ── Simplify ───────────────────────────────────────────────────
class SimplifyRequest(BaseModel):
    text: str
    section_type: str = "legal"


class SimplifyResponse(BaseModel):
    original: str
    simplified: str


# ── Sync markers (karaoke) ─────────────────────────────────────
class SyncMarker(BaseModel):
    section_id: str
    section_type: str
    tone: str
    text: str
    start_ms: int
    end_ms: int


class SyncOut(BaseModel):
    document_id: str
    total_duration_ms: int
    markers: List[SyncMarker]
