import os
from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # App
    APP_NAME: str = "AccessDoc API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = "sqlite:///./accessdoc.db"

    # Storage
    BASE_DIR: Path = Path(__file__).parent
    UPLOAD_DIR: Path = BASE_DIR / "storage" / "uploads"
    AUDIO_DIR: Path = BASE_DIR / "storage" / "audio"

    # API Keys (optional — falls back to demo mode if absent)
    OPENAI_API_KEY: str = ""
    GROQ_API_KEY: str = ""
    MURF_API_KEY: str = ""

    # MURF API
    MURF_API_URL: str = "https://api.murf.ai/v1/speech/generate"

    # Audio
    MAX_SECTION_LENGTH: int = 1000   # chars per TTS chunk
    AUDIO_FORMAT: str = "MP3"
    AUDIO_SAMPLE_RATE: int = 24000

    # CORS
    ALLOWED_ORIGINS: list = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()

# Ensure storage directories exist
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.AUDIO_DIR.mkdir(parents=True, exist_ok=True)
