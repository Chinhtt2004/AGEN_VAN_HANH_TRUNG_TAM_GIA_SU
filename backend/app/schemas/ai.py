from pydantic import field_validator

from app.schemas.base import APIModel


class MarketingRequest(APIModel):
    type: str
    subject: str | None = None
    grade: str | None = None
    area: str | None = None
    salary: int | None = None
    schedule: str | None = None
    requirement: str | None = None
    tone: str = 'friendly'


class MarketingResponse(APIModel):
    caption: str
    hashtags: str
    title_suggestions: list[str] = []

    @field_validator('hashtags', mode='before')
    @classmethod
    def normalize_hashtags(cls, value):
        if isinstance(value, list):
            return ' '.join(str(item).strip() for item in value if str(item).strip())
        if value is None:
            return ''
        return str(value)

    @field_validator('title_suggestions', mode='before')
    @classmethod
    def normalize_title_suggestions(cls, value):
        if value is None:
            return []
        if isinstance(value, list):
            return [str(item).strip() for item in value if str(item).strip()]
        if isinstance(value, str):
            return [item.strip(' -•\t') for item in value.replace(';', '\n').split('\n') if item.strip(' -•\t')]
        return []


class ChatbotMessageRequest(APIModel):
    message: str
    customer_type: str = 'parent'


class ChatbotMessageResponse(APIModel):
    reply: str
    intent: str
    extracted_data: dict = {}
