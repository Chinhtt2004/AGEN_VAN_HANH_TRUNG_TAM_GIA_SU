from datetime import datetime
from typing import Literal

from app.schemas.base import APIModel

ApplicationStatus = Literal['pending', 'approved', 'rejected', 'withdrawn']


class ApplicationCreate(APIModel):
    tutor_id: str
    class_id: str
    matching_score: int = 0
    status: ApplicationStatus = 'pending'


class ApplicationOut(APIModel):
    id: str
    tutor_id: str
    tutor_name: str
    class_id: str
    class_code: str
    subject: str
    area: str
    matching_score: int
    status: ApplicationStatus
    created_at: datetime
