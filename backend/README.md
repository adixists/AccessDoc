# AccessDoc Backend — Quick Start

## Prerequisites
- Python 3.11+
- `pip` package manager
- [Tesseract OCR](https://github.com/UB-Mannheim/tesseract/wiki) *(optional — for scanned image OCR)*
- [FFmpeg](https://ffmpeg.org/download.html) *(optional — for MP3 stitching; WAV fallback used otherwise)*

## Setup

```bash
cd backend

# 1. Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure API keys (optional — demo mode works without them)
copy .env.example .env
# Edit .env and add your GROQ_API_KEY and MURF_API_KEY

# 4. Start the server
uvicorn main:app --reload --port 8000
```

## API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| `GET`  | `/health` | Health check + mode info |
| `GET`  | `/docs` | Swagger UI |
| `POST` | `/api/documents/upload` | Upload & process document |
| `GET`  | `/api/documents/{id}/status` | Poll processing progress (0-100%) |
| `GET`  | `/api/documents/{id}` | Full document + sections |
| `DELETE` | `/api/documents/{id}` | Delete document + audio files |
| `GET`  | `/api/audio/{id}/stream` | Stream final MP3/WAV |
| `GET`  | `/api/audio/{id}/sync` | Karaoke sync markers |
| `POST` | `/api/simplify` | AI-simplify complex section text |
| `POST` | `/api/bookmarks/` | Create bookmark |
| `GET`  | `/api/bookmarks/{doc_id}` | List bookmarks for a document |
| `DELETE` | `/api/bookmarks/{id}` | Delete bookmark |

## Supported File Formats

| Format | Extensions | Parser |
|--------|-----------|--------|
| PDF | `.pdf` | pdfplumber + pytesseract fallback |
| Word | `.docx`, `.doc` | python-docx |
| Excel | `.xlsx`, `.xls` | openpyxl |
| PowerPoint | `.pptx`, `.ppt` | python-pptx |
| Plain text | `.txt` | UTF-8 file reader |
| Images | `.png`, `.jpg`, `.jpeg`, `.tiff`, `.bmp` | pytesseract |

## Processing Pipeline

```
upload → OCR/extract → chunk → AI classify → MURF TTS (per section) → stitch → ready
```

Each stage updates `status` and `progress` (0–100) in the DB, which the frontend polls every 1.5s.

## Demo Mode
When API keys are absent the pipeline still runs fully:
- **Classifier**: keyword heuristics to label sections (warning, legal, summary, etc.)
- **MURF TTS**: silent WAV stubs with timing estimated at 140 wpm
- **Audio**: stitched into a valid WAV you can scrub through the player

## MURF API Notes
- **Rate parameter**: `-50` to `+50` (0 = normal speed). The mapping is `(speed - 1.0) * 100`.
- **Duration field**: `audioLengthInSeconds` (float).
- **Audio format**: MP3, downloaded via the `audioFile` URL in the response.

## Database
SQLite is auto-created at `backend/accessdoc.db` on first run.
To switch to PostgreSQL, set `DATABASE_URL=postgresql://user:pass@host/db` in `.env`.
