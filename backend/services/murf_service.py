"""
MURF AI TTS Service
-------------------
Calls the MURF API to generate audio per section.
Falls back to generating silent WAV stubs in demo mode (no API key).

MURF API docs: https://murf.ai/api/docs
"""
import os
import time
import struct
import logging
import hashlib
import requests
from pathlib import Path

from config import settings

logger = logging.getLogger(__name__)


def generate_audio(
    text: str,
    section_id: str,
    voice_id: str = "en-US-natalie",
    speed: float = 1.0,
    pitch: int = 0,
) -> tuple[str, int]:
    """
    Generate audio for a section.
    Returns: (audio_file_path, duration_ms)
    """
    if not settings.MURF_API_KEY:
        return _generate_stub_audio(text, section_id)

    try:
        return _call_murf_api(text, section_id, voice_id, speed, pitch)
    except Exception as e:
        logger.warning(f"MURF API failed: {e}. Using stub audio.")
        return _generate_stub_audio(text, section_id)


def _call_murf_api(
    text: str,
    section_id: str,
    voice_id: str,
    speed: float,
    pitch: int,
) -> tuple[str, int]:
    """Real MURF API call."""
    headers = {
        "Content-Type": "application/json",
        "api-key": settings.MURF_API_KEY,
    }

    # MURF rate range: -50 to +50, where 0 = normal speed (1.0x)
    # speed 0.8 → rate -20, speed 1.0 → rate 0, speed 1.3 → rate +30
    rate = max(-50, min(50, int((speed - 1.0) * 100)))

    payload = {
        "voiceId": voice_id,
        "text": text[:3000],   # MURF max per request
        "audioFormat": "MP3",
        "rate": rate,
        "pitch": pitch,
        "sampleRate": settings.AUDIO_SAMPLE_RATE,
        "encodeAsBase64": False,
    }

    resp = requests.post(
        settings.MURF_API_URL,
        headers=headers,
        json=payload,
        timeout=60,
    )

    if not resp.ok:
        logger.error(f"MURF API error {resp.status_code}: {resp.text[:300]}")
        resp.raise_for_status()

    data = resp.json()

    # MURF v1 returns audioFile URL
    audio_url = (
        data.get("audioFile")
        or data.get("audio_file")
        or data.get("audioUrl")
        or data.get("url")
    )
    # MURF returns audioLengthInSeconds as a float
    raw_duration = (
        data.get("audioLengthInSeconds")
        or data.get("audioDurationInSeconds")
        or data.get("audio_duration_in_seconds")
        or data.get("duration")
        or 0
    )
    try:
        duration_ms = int(float(raw_duration) * 1000)
    except (TypeError, ValueError):
        duration_ms = 0

    if not audio_url:
        raise ValueError(f"MURF returned no audio URL. Response keys: {list(data.keys())}")

    # Download audio file
    audio_resp = requests.get(audio_url, timeout=30)
    audio_resp.raise_for_status()

    out_path = settings.AUDIO_DIR / f"{section_id}.mp3"
    out_path.write_bytes(audio_resp.content)
    logger.info(f"MURF audio saved: {out_path} ({duration_ms}ms)")
    return str(out_path), duration_ms


def _generate_stub_audio(text: str, section_id: str) -> tuple[str, int]:
    """
    Demo mode: create a real silent WAV file.
    Duration is estimated from word count (avg 140 wpm).
    """
    words = len(text.split())
    duration_ms = max(1000, int((words / 140) * 60 * 1000))   # 140 words per minute

    out_path = settings.AUDIO_DIR / f"{section_id}.wav"
    _write_silent_wav(str(out_path), duration_ms)
    logger.info(f"Stub audio created: {out_path} ({duration_ms}ms, {words} words)")
    return str(out_path), duration_ms


def _write_silent_wav(path: str, duration_ms: int):
    """Write a valid minimal WAV file filled with silence."""
    sample_rate = 22050
    num_channels = 1
    bits_per_sample = 16
    num_samples = int(sample_rate * duration_ms / 1000)
    data_size = num_samples * num_channels * (bits_per_sample // 8)
    byte_rate = sample_rate * num_channels * (bits_per_sample // 8)
    block_align = num_channels * (bits_per_sample // 8)

    with open(path, "wb") as f:
        # RIFF header
        f.write(b"RIFF")
        f.write(struct.pack("<I", 36 + data_size))
        f.write(b"WAVE")
        # fmt chunk
        f.write(b"fmt ")
        f.write(struct.pack("<IHHIIHH", 16, 1, num_channels, sample_rate,
                             byte_rate, block_align, bits_per_sample))
        # data chunk
        f.write(b"data")
        f.write(struct.pack("<I", data_size))
        f.write(b"\x00" * data_size)
