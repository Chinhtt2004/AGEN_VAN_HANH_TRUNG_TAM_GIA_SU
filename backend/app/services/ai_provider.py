import json
from typing import Any

from openai import OpenAI

from app.core.config import settings


def _json_from_text(text: str) -> dict[str, Any] | None:
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return None


class AIProvider:
    def __init__(self) -> None:
        self.enabled = bool(settings.OPENAI_API_KEY)
        self.client = OpenAI(api_key=settings.OPENAI_API_KEY) if self.enabled else None

    def generate_json(self, system_prompt: str, user_prompt: str, fallback: dict[str, Any]) -> dict[str, Any]:
        if not self.client:
            return fallback
        try:
            response = self.client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {'role': 'system', 'content': system_prompt},
                    {'role': 'user', 'content': user_prompt},
                ],
                response_format={'type': 'json_object'},
                temperature=0.4,
            )
            content = response.choices[0].message.content or '{}'
            return _json_from_text(content) or fallback
        except Exception:
            return fallback


ai_provider = AIProvider()
