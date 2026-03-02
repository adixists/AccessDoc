"""
Audio Stitcher Service
----------------------
Concatenates per-section audio clips into one seamless file.
Uses pydub which wraps FFmpeg. Falls back to simple WAV concat if pydub missing.
"""
import logging
import struct
import wave
from pathlib import Path
from typing import List, Tuple

from config import settings

logger = logging.getLogger(__name__)


def stitch_audio(section_clips: List[Tuple[str, int]]) -> Tuple[str, int, List[int]]:
    """
    Concatenate audio clips in order.

    Args:
        section_clips: list of (file_path, duration_ms) per section

    Returns:
        (output_path, total_duration_ms, list_of_start_offsets_ms)
    """
    if not section_clips:
        raise ValueError("No audio clips to stitch")

    try:
        return _stitch_pydub(section_clips)
    except Exception as e:
        logger.warning(f"pydub stitch failed ({e}), using WAV concat fallback")
        return _stitch_wav_concat(section_clips)


def _stitch_pydub(section_clips: List[Tuple[str, int]]) -> Tuple[str, int, List[int]]:
    """Stitch using pydub (handles MP3 + WAV)."""
    from pydub import AudioSegment

    combined = AudioSegment.empty()
    start_offsets: List[int] = []

    for clip_path, _ in section_clips:
        path = Path(clip_path)
        if not path.exists():
            logger.warning(f"Missing clip: {clip_path}")
            continue

        start_offsets.append(len(combined))   # ms offset before appending

        ext = path.suffix.lower().lstrip(".")
        if ext == "mp3":
            seg = AudioSegment.from_mp3(str(path))
        elif ext in ("wav", "wave"):
            seg = AudioSegment.from_wav(str(path))
        else:
            seg = AudioSegment.from_file(str(path))

        # Optional: add 150ms silence between sections for natural pause
        pause = AudioSegment.silent(duration=150)
        combined = combined + seg + pause

    total_ms = len(combined)
    out_path = settings.AUDIO_DIR / "final_combined.mp3"
    combined.export(str(out_path), format="mp3", bitrate="128k")
    logger.info(f"Stitched audio: {out_path} ({total_ms}ms)")
    return str(out_path), total_ms, start_offsets


def _stitch_wav_concat(section_clips: List[Tuple[str, int]]) -> Tuple[str, int, List[int]]:
    """Pure-Python WAV concatenation fallback (no FFmpeg required)."""
    params = None
    frames_list = []
    start_offsets: List[int] = []
    current_ms = 0
    sample_rate = 22050

    for clip_path, duration_ms in section_clips:
        path = Path(clip_path)
        if not path.exists():
            continue
        start_offsets.append(current_ms)
        try:
            with wave.open(str(path), "rb") as wf:
                if params is None:
                    params = wf.getparams()
                frames_list.append(wf.readframes(wf.getnframes()))
        except Exception as e:
            logger.warning(f"WAV read error {clip_path}: {e}")
            # Append silence stub for this section
            silence_frames = b"\x00" * (sample_rate * 2 * duration_ms // 1000)
            frames_list.append(silence_frames)

        current_ms += duration_ms + 150   # add 150ms gap

    total_ms = current_ms
    out_path = settings.AUDIO_DIR / "final_combined.wav"

    if params is None:
        # Build default params
        import collections
        Params = collections.namedtuple("Params", ["nchannels","sampwidth","framerate","nframes","comptype","compname"])
        params = Params(1, 2, sample_rate, 0, "NONE", "not compressed")

    with wave.open(str(out_path), "wb") as out_wav:
        out_wav.setnchannels(params.nchannels)
        out_wav.setsampwidth(params.sampwidth)
        out_wav.setframerate(params.framerate)
        for frames in frames_list:
            out_wav.writeframes(frames)

    logger.info(f"WAV concat fallback: {out_path} ({total_ms}ms)")
    return str(out_path), total_ms, start_offsets
