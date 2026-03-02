"""
OCR Service — extracts clean text from PDF, DOCX, and image files.
Handles:
  - PDF: pdfplumber (structured) → fallback pytesseract (scanned)
  - DOCX: python-docx
  - Images: pytesseract
"""
import os
import logging
from pathlib import Path
from typing import List

logger = logging.getLogger(__name__)


def extract_text(file_path: str, file_type: str) -> str:
    """Main entry — returns full extracted text as a single string."""
    path = Path(file_path)
    if not path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    if file_type == "pdf":
        return _extract_pdf(file_path)
    elif file_type == "docx":
        return _extract_docx(file_path)
    elif file_type in ("image", "png", "jpg", "jpeg", "tiff", "bmp"):
        return _extract_image(file_path)
    else:
        raise ValueError(f"Unsupported file type: {file_type}")


def _extract_pdf(path: str) -> str:
    """Extract text from PDF using pdfplumber; fall back to pytesseract for scanned pages."""
    try:
        import pdfplumber
        text_parts = []
        with pdfplumber.open(path) as pdf:
            for page in pdf.pages:
                text = page.extract_text()
                if text and text.strip():
                    text_parts.append(text.strip())
                else:
                    # Scanned page — try OCR
                    try:
                        img = page.to_image(resolution=200).original
                        ocr_text = _ocr_image_obj(img)
                        if ocr_text.strip():
                            text_parts.append(ocr_text.strip())
                    except Exception as e:
                        logger.warning(f"OCR fallback failed on page: {e}")
        return "\n\n".join(text_parts) if text_parts else ""
    except ImportError:
        logger.warning("pdfplumber not installed — using PyPDF2 fallback")
        return _extract_pdf_pypdf2(path)


def _extract_pdf_pypdf2(path: str) -> str:
    try:
        import PyPDF2
        text_parts = []
        with open(path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                t = page.extract_text()
                if t:
                    text_parts.append(t)
        return "\n\n".join(text_parts)
    except Exception as e:
        raise RuntimeError(f"PDF extraction failed: {e}")


def _extract_docx(path: str) -> str:
    try:
        from docx import Document
        doc = Document(path)
        parts = []
        for para in doc.paragraphs:
            if para.text.strip():
                parts.append(para.text.strip())
        return "\n\n".join(parts)
    except Exception as e:
        raise RuntimeError(f"DOCX extraction failed: {e}")


def _extract_image(path: str) -> str:
    try:
        import pytesseract
        from PIL import Image
        img = Image.open(path)
        text = pytesseract.image_to_string(img)
        return text.strip()
    except Exception as e:
        raise RuntimeError(f"Image OCR failed: {e}")


def _ocr_image_obj(img) -> str:
    try:
        import pytesseract
        return pytesseract.image_to_string(img)
    except Exception:
        return ""


def chunk_text(text: str, max_chars: int = 800) -> List[str]:
    """
    Split text into semantic chunks:
    1. Split on double newlines (paragraphs)
    2. If a paragraph is too long, split further on sentences
    """
    import re
    paragraphs = re.split(r"\n{2,}", text)
    chunks: List[str] = []

    for para in paragraphs:
        para = para.strip()
        if not para:
            continue
        if len(para) <= max_chars:
            chunks.append(para)
        else:
            # Split long paragraph on sentence boundaries
            sentences = re.split(r"(?<=[.!?])\s+", para)
            current = ""
            for sent in sentences:
                if len(current) + len(sent) + 1 <= max_chars:
                    current = (current + " " + sent).strip()
                else:
                    if current:
                        chunks.append(current)
                    current = sent
            if current:
                chunks.append(current)

    return [c for c in chunks if c.strip()]
