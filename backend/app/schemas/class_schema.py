from datetime import datetime
from typing import Literal

from app.schemas.base import APIModel

ClassStatus = Literal['new', 'finding_tutor', 'waiting_approval', 'assigned', 'in_progress', 'completed', 'cancelled', 'difficult']
DifficultyLevel = Literal['low', 'medium', 'high']


class ClassBase(APIModel):
    class_code: str
    student_id: str
    subject: str
    grade: str
    area: str
    schedule: str
    salary: int
    requirement: str = ''
    status: ClassStatus = 'new'
    difficulty_level: DifficultyLevel = 'low'


class ClassCreate(ClassBase):
    pass


class ClassUpdate(ClassBase):
    pass


class ClassOut(ClassBase):
    id: str
    created_at: datetime


class MatchedTutorOut(APIModel):
    id: str
    name: str
    subjects: list[str]
    area: str
    experience: int
    score: int
    explanation: str
    reasons: list[str]


class DifficultyAnalysisOut(APIModel):
    difficulty_level: DifficultyLevel
    score: int
    reasons: list[str]
    explanation: str
