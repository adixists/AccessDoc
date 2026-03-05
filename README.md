# AccessDoc 🎙️

**Your Documents. Now With a Voice.**

AccessDoc is an AI-powered document accessibility engine that converts PDFs, DOCX, Excel spreadsheets, PowerPoint presentations, images, and plain text files into natural-sounding voice narrations. Built with intelligent OCR, context-aware AI text classification, and high-quality voice synthesis, it makes every document universally accessible.

![Upload Zone Preview](./.github/preview.png)

---

## ✨ Features

- **Broad Format Support**: Extracts text from **PDF**, **DOCX**, **XLSX**, **PPTX**, **TXT**, and **images** (PNG, JPG, TIFF, BMP) — including scanned pages via `pytesseract`.
- **AI Classification & Simplification**: Uses Groq (`llama-3.3-70b-versatile`) to classify each section by type (warning, legal, summary, instruction, data…) and tone, with a 1-click **Simplify** feature for complex jargon.
- **Natural Narration via Murf AI**: Generates high-quality, continuous MP3 audio streams with context-appropriate voice speeds and pitches per section type.
- **Interactive Audio Player**:
  - Dynamic karaoke-style text display synced with narration
  - Real-time speed (1×, 1.25×, 1.5×, 2×) and volume controls
  - Section markers on the timeline + 1-click bookmarks
- **Background Processing Pipeline**: Upload returns instantly (202); processing runs fully in a background thread with live status polling.
- **Demo Mode**: Works without any API keys — uses keyword heuristics for classification and browser Speech Synthesis for playback.

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + **Vite 6** + **TypeScript**
- **Tailwind CSS** for styling
- **motion/react** for smooth animations
- **Lucide React** for icons

### Backend
- **FastAPI** (Python 3.11+) — async API
- **SQLite + SQLAlchemy** — document metadata, sections, bookmarks
- **Groq Cloud API** — ultra-fast section classification (`llama-3.3-70b-versatile`)
- **Murf Studio API** — contextual text-to-speech (MP3)
- **pdfplumber / python-docx / openpyxl / python-pptx / pytesseract** — OCR & extraction
- **Pydub** — audio stitching (requires FFmpeg)

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- Python 3.11+
- [Groq API Key](https://console.groq.com) *(optional — falls back to rule-based classifier)*
- [Murf API Key](https://murf.ai/) *(optional — falls back to browser Speech Synthesis)*
- [Tesseract OCR](https://github.com/UB-Mannheim/tesseract/wiki) *(optional — required only for scanned image PDFs)*
- [FFmpeg](https://ffmpeg.org/download.html) *(optional — required for MP3 stitching; WAV fallback used otherwise)*

### 1. Clone
```bash
git clone https://github.com/adixists/AccessDoc.git
cd AccessDoc
```

### 2. Backend Setup
```bash
cd backend

# Create & activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS / Linux

# Install dependencies
pip install -r requirements.txt

# Configure API keys
copy .env.example .env       # Windows
# cp .env.example .env       # macOS / Linux
# → Edit .env and fill in GROQ_API_KEY and MURF_API_KEY

# Start the API server
uvicorn main:app --reload --port 8000
```
Backend → `http://localhost:8000` · Swagger docs → `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
# From the root AccessDoc/ directory
npm install
npm run dev
```
Frontend → `http://localhost:5173`

> **Note:** The Vite dev server proxies all `/api/*` requests to `127.0.0.1:8000`. If you run uvicorn on a different port, update the `server.proxy` target in `vite.config.ts`.

---

## 📂 Supported File Formats

| Format | Extension | Extraction Method |
|--------|-----------|-------------------|
| PDF | `.pdf` | pdfplumber → pytesseract fallback |
| Word | `.docx`, `.doc` | python-docx (paragraphs + tables) |
| Excel | `.xlsx`, `.xls` | openpyxl (all sheets) |
| PowerPoint | `.pptx`, `.ppt` | python-pptx (all slides) |
| Plain Text | `.txt` | UTF-8 reader |
| Images | `.png`, `.jpg`, `.jpeg`, `.tiff`, `.bmp` | pytesseract OCR |

---

## 🔑 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | Optional | Groq API key for AI section classification |
| `MURF_API_KEY` | Optional | Murf AI key for TTS voice generation |
| `DATABASE_URL` | Optional | Database URL (default: `sqlite:///./accessdoc.db`) |
| `DEBUG` | Optional | Enable debug logging (default: `True`) |

---

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License
MIT License — see [LICENSE](./LICENSE) for details.