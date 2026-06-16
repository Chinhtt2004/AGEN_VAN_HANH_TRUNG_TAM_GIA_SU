import json
import logging
import os
from typing import Any

from google import genai
from google.genai import types

from app.core.config import settings

logger = logging.getLogger(__name__)


def _json_from_text(text: str) -> dict[str, Any] | None:
    cleaned = (text or '').strip()
    if cleaned.startswith('```'):
        cleaned = cleaned.strip('`')
        if cleaned.lower().startswith('json'):
            cleaned = cleaned[4:].strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return None


class AIProvider:
    """Gemini API wrapper.

    The provider reads GEMINI_API_KEY at runtime instead of caching it at import time.
    This keeps Docker/root .env debugging simple: edit .env, restart backend, then check /health.
    """

    @property
    def api_key(self) -> str:
        return (settings.GEMINI_API_KEY or os.getenv('GEMINI_API_KEY') or os.getenv('GOOGLE_API_KEY') or '').strip()

    @property
    def model(self) -> str:
        return (settings.GEMINI_MODEL or os.getenv('GEMINI_MODEL') or 'gemini-2.5-flash').strip()

    @property
    def provider(self) -> str:
        return 'gemini'

    @property
    def enabled(self) -> bool:
        return bool(self.api_key)

    def _client(self) -> genai.Client | None:
        if not self.api_key:
            return None
        return genai.Client(api_key=self.api_key)

    def generate_json(self, system_prompt: str, user_prompt: str, fallback: dict[str, Any]) -> dict[str, Any]:
        client = self._client()
        if not client:
            logger.warning('GEMINI_API_KEY is empty in backend runtime; using fallback')
            return fallback

        prompt = (
            f'{system_prompt}\n\n'
            f'{user_prompt}\n\n'
            'Yêu cầu bắt buộc: chỉ trả về một JSON object hợp lệ, không markdown, không giải thích ngoài JSON.'
        )

        try:
            response = client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type='application/json',
                    temperature=0.4,
                ),
            )
            content = response.text or '{}'
            data = _json_from_text(content)
            if not data:
                logger.warning('Gemini returned non-JSON content; using fallback. Content preview: %s', content[:300])
                return fallback
            return data
        except Exception as exc:
            logger.exception('Gemini request failed, using fallback: %s', exc)
            return fallback


ai_provider = AIProvider()
