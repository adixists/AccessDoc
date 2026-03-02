# AccessDoc 🎙️

**Your Documents. Now With a Voice.**

AccessDoc is an AI-powered document accessibility engine that converts PDFs, DOCX files, images, and raw text into natural-sounding voice narrations. Built with intelligent OCR, context-aware AI text classification, and high-quality voice synthesis, it makes every document universally accessible and easy to digest.

![Upload Zone Preview](./.github/preview.png) *(Add a screenshot here)*

---

## ✨ Features

- **Intelligent Document Parsing**: Extracts text from PDFs (using `pdfplumber`), DOCX files, and images (using `pytesseract` for scanned documents).
- **AI Text Classification & Simplification**: Leverages Groq (`llama-3.3-70b-versatile`) to classify the tone and content of document sections, and provides a 1-click text "Simplify" feature for complex legal or academic jargon.
- **Natural Narration**: Uses the Murf AI API to generate high-quality, continuous audio streams grouped by logical document sections.
- **Interactive Audio Player**: 
  - Dynamic "karaoke-style" text highlighting synced with the voice narration
  - Real-time speed and volume controls
  - 1-click bookmaking and section hopping
- **Local Document History**: Instantly switch back to recently processed documents without re-uploading.

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + **Vite**
- **TypeScript**
- **Tailwind CSS** for styling
- **motion/react** for smooth UI animations
- **Lucide React** for icons

### Backend
- **FastAPI** (Python) for high-performance async API routes
- **SQLite + SQLAlchemy** for tracking document metadata, sections, and bookmarks
- **Groq Cloud API** for ultra-fast document summarization and section classification
- **Murf Studio API** for text-to-speech synthesis
- **Pydub** for audio manipulation and stitching
- **pdfplumber / python-docx / pytesseract** for powerful OCR capabilities

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Python (3.10+)
- [Groq API Key](https://console.groq.com)
- [Murf API Key](https://murf.ai/)

### 1. Clone the Repository
```bash
git clone https://github.com/adixists/AccessDoc.git
cd AccessDoc
```

### 2. Setup the Backend
Navigate to the backend directory, create a virtual environment, and install dependencies:
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file in the `backend/` directory with the following variables:
```env
# backend/.env
GROQ_API_KEY="your-groq-api-key-here"
MURF_API_KEY="your-murf-api-key-here"
DATABASE_URL="sqlite:///./accessdoc.db"
DEBUG=True
```

Start the FastAPI server:
```bash
uvicorn main:app --reload --port 8000
```
*The backend will be available at `http://localhost:8000`*

### 3. Setup the Frontend
Open a new terminal window, navigate back to the root `AccessDoc` directory, and install dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```
*The frontend will be available at `http://localhost:5173`*

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License
This project is licensed under the MIT License.