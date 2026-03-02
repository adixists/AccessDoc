"""
Bookmarks Router — create, list, delete document bookmarks
"""
import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.document import Document, DocumentSection, Bookmark
from schemas.document import BookmarkCreate, BookmarkOut

router = APIRouter(prefix="/api/bookmarks", tags=["bookmarks"])


@router.post("/", response_model=BookmarkOut, status_code=201)
def create_bookmark(req: BookmarkCreate, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == req.document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    bookmark = Bookmark(
        id=str(uuid.uuid4()),
        document_id=req.document_id,
        section_id=req.section_id,
        label=req.label,
        timestamp_ms=req.timestamp_ms,
    )
    db.add(bookmark)
    db.commit()
    db.refresh(bookmark)
    return bookmark


@router.get("/{document_id}", response_model=List[BookmarkOut])
def list_bookmarks(document_id: str, db: Session = Depends(get_db)):
    return (
        db.query(Bookmark)
        .filter(Bookmark.document_id == document_id)
        .order_by(Bookmark.timestamp_ms)
        .all()
    )


@router.delete("/{bookmark_id}")
def delete_bookmark(bookmark_id: str, db: Session = Depends(get_db)):
    bm = db.query(Bookmark).filter(Bookmark.id == bookmark_id).first()
    if not bm:
        raise HTTPException(status_code=404, detail="Bookmark not found")
    db.delete(bm)
    db.commit()
    return {"message": "Bookmark deleted", "id": bookmark_id}
