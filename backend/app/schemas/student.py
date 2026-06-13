from datetime import datetime
from typing import Literal

from app.schemas.base import APIModel

StudentStatus = Literal['new', 'finding_tutor', 'assigned', 'cancelled']
LearningType = Literal['online', 'offline']


class StudentBase(APIModel):
    parent_name: str
    phone: str
    student_name: str
    grade: str
    subject: str
    area: str
    learning_type: LearningType
    schedule: str
    budget: int
    status: StudentStatus = 'new'
    note: str = ''


class StudentCreate(StudentBase):
    pass


class StudentUpdate(StudentBase):
    pass


class StudentOut(StudentBase):
    id: str
    created_at: datetime
