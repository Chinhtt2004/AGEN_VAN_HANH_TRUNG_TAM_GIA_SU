from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.ai_log import AILog
from app.schemas.ai import ChatbotMessageRequest, ChatbotMessageResponse, MarketingRequest, MarketingResponse
from app.services.ai_tasks import chatbot_reply, generate_marketing_content

router = APIRouter(prefix='/ai', tags=['ai'], dependencies=[Depends(get_current_user)])


@router.post('/marketing/generate', response_model=MarketingResponse)
def generate_marketing(payload: MarketingRequest, db: Session = Depends(get_db)):
    input_data = payload.model_dump()
    output = generate_marketing_content(input_data)
    db.add(AILog(type='marketing', input=input_data, output=output))
    db.commit()
    return output


@router.post('/chatbot/message', response_model=ChatbotMessageResponse)
def send_chatbot_message(payload: ChatbotMessageRequest, db: Session = Depends(get_db)):
    input_data = payload.model_dump()
    output = chatbot_reply(payload.message, payload.customer_type)
    db.add(AILog(type='chatbot', input=input_data, output=output))
    db.commit()
    return output
