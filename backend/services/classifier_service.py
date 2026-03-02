"""
AI Classifier Service
---------------------
Sends each text chunk to Groq (llama-3.3-70b-versatile) and gets back:
  - section_type: warning | info | summary | instruction | legal | header | data | general
  - tone: urgent | calm | authoritative | warm | neutral | formal
  - murf_voice_id: best MURF voice for this section
  - murf_speed: 0.8 – 1.3
  - murf_pitch: -5 – +5

Falls back to rule-based heuristics if GROQ_API_KEY is not set.
"""
import re
import json
import logging
from typing import Dict, Any

from config import settings

logger = logging.getLogger(__name__)

# MURF voice mapping per section type
VOICE_MAP = {
    "warning":     {"voice_id": "en-US-natalie",  "speed": 0.9, "pitch": -2},
    "legal":       {"voice_id": "en-US-natalie",  "speed": 0.85,"pitch": -3},
    "instruction": {"voice_id": "en-US-clyde",    "speed": 0.95,"pitch": 0},
    "data":        {"voice_id": "en-US-marcus",   "speed": 1.0, "pitch": 0},
    "summary":     {"voice_id": "en-US-julia",    "speed": 1.05,"pitch": 2},
    "header":      {"voice_id": "en-US-ken",      "speed": 1.0, "pitch": 3},
    "info":        {"voice_id": "en-US-marcus",   "speed": 1.0, "pitch": 0},
    "general":     {"voice_id": "en-US-julia",    "speed": 1.0, "pitch": 0},
}

CLASSIFICATION_PROMPT = """Classify the following document section for audio narration.

Return ONLY valid JSON with these exact keys:
{
  "section_type": "warning|info|summary|instruction|legal|header|data|general",
  "tone": "urgent|calm|authoritative|warm|neutral|formal",
  "confidence": 0.0-1.0
}

Section text:
\"\"\"
{text}
\"\"\"
"""


def classify_section(text: str) -> Dict[str, Any]:
    """Classify a single text section. Returns classification dict."""
    if not settings.GROQ_API_KEY:
        return _rule_based_classify(text)
    try:
        return _groq_classify(text)
    except Exception as e:
        logger.warning(f"Groq classification failed: {e}. Using rule-based fallback.")
        return _rule_based_classify(text)


def _groq_classify(text: str) -> Dict[str, Any]:
    from groq import Groq
    client = Groq(api_key=settings.GROQ_API_KEY)

    truncated = text[:1200]   # keep token cost low
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are a document section classifier. Respond only with valid JSON."},
            {"role": "user", "content": CLASSIFICATION_PROMPT.format(text=truncated)},
        ],
        max_tokens=120,
        temperature=0.1,
    )
    raw = response.choices[0].message.content.strip()
    # Strip markdown code fences if present
    raw = re.sub(r"```json|```", "", raw).strip()
    result = json.loads(raw)
    return _enrich(result, text)


def _rule_based_classify(text: str) -> Dict[str, Any]:
    """Fast deterministic classifier using keyword heuristics."""
    lower = text.lower()

    # Section type
    if any(w in lower for w in ["warning", "caution", "danger", "alert", "do not", "important"]):
        section_type = "warning"
    elif any(w in lower for w in ["shall", "herein", "pursuant", "whereas", "notwithstanding", "liability"]):
        section_type = "legal"
    elif any(w in lower for w in ["step", "first", "then", "next", "finally", "proceed", "1.", "2.", "3."]):
        section_type = "instruction"
    elif any(w in lower for w in ["in conclusion", "summary", "in summary", "to summarize", "overview"]):
        section_type = "summary"
    elif any(w in lower for w in ["%", "million", "billion", "revenue", "growth", "quarter", "annual"]):
        section_type = "data"
    elif len(text.split()) < 10:
        section_type = "header"
    elif any(w in lower for w in ["note:", "info:", "please note", "be aware"]):
        section_type = "info"
    else:
        section_type = "general"

    # Tone
    tone_map = {
        "warning": "urgent",
        "legal": "formal",
        "instruction": "calm",
        "summary": "warm",
        "data": "authoritative",
        "header": "neutral",
        "info": "neutral",
        "general": "neutral",
    }

    tone = tone_map.get(section_type, "neutral")
    return _enrich({"section_type": section_type, "tone": tone, "confidence": 0.75}, text)


def _enrich(result: Dict, text: str) -> Dict:
    """Add MURF voice params based on section_type."""
    stype = result.get("section_type", "general")
    voice_params = VOICE_MAP.get(stype, VOICE_MAP["general"])
    result.update(voice_params)
    return result


async def simplify_text(text: str, section_type: str = "legal") -> str:
    """Rewrite complex text into plain language using Groq."""
    if not settings.GROQ_API_KEY:
        return _mock_simplify(text)
    try:
        from groq import Groq
        client = Groq(api_key=settings.GROQ_API_KEY)
        prompt = (
            f"Rewrite the following {section_type} text in plain, simple English "
            f"that anyone can understand. Keep it concise. Preserve all key information.\n\n"
            f"Original:\n{text}\n\nSimplified:"
        )
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=400,
            temperature=0.3,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        logger.warning(f"Groq simplify failed: {e}")
        return _mock_simplify(text)


def _mock_simplify(text: str) -> str:
    """Demo-mode simplification — truncates and adds note."""
    words = text.split()
    short = " ".join(words[:40])
    if len(words) > 40:
        short += "..."
    return f"[Simplified] {short}"
