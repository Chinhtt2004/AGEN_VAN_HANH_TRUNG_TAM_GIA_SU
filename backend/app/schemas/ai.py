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
    title_suggestions: list[str]


class ChatbotMessageRequest(APIModel):
    message: str
    customer_type: str = 'parent'


class ChatbotMessageResponse(APIModel):
    reply: str
    intent: str
    extracted_data: dict = {}
