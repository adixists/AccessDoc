# AccessDoc Backend — Quick Start

## Prerequisites
- Python 3.11+
- `pip` package manager
- Optional: [Tesseract OCR](https://github.com/UB-Mannheim/tesseract/wiki) (for image scans)
- Optional: [FFmpeg](https://ffmpeg.org/download.html) (for MP3 stitching)

## Setup

```bash
cd backend

# 1. Create virtual environment
python -m venv venv
venv\Scripts\activate     # Windows
# source venv/bin/activate  # Mac/Linux

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure API keys (optional — demo mode works without them)
copy .env.example .env
# Edit .env and add OPENAI_API_KEY and MURF_API_KEY if you have them

# 4. Start the server
uvicorn main:app --reload --port 8000
```

## API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| `GET`  | `/health` | Health check + mode info |
| `GET`  | `/docs` | Swagger UI |
| `POST` | `/api/documents/upload` | Upload & process document |
| `GET`  | `/api/documents/{id}/status` | Poll processing progress |
| `GET`  | `/api/documents/{id}` | Full document + sections |
| `GET`  | `/api/audio/{id}/stream` | Stream final MP3 |
| `GET`  | `/api/audio/{id}/sync` | Karaoke sync markers |
| `POST` | `/api/simplify` | Simplify complex text |
| `POST` | `/api/bookmarks/` | Create bookmark |
| `GET`  | `/api/bookmarks/{doc_id}` | List bookmarks |

## Demo Mode
When API keys are absent the pipeline still runs fully:
- **Classifier**: uses keyword heuristics to label sections
- **MURF TTS**: generates silent WAV stubs with accurate timing
- **Audio**: stitched into a valid WAV file you can play

## Database
SQLite database is auto-created at `backend/accessdoc.db` on first run.
To switch to PostgreSQL, set `DATABASE_URL` in `.env`.
