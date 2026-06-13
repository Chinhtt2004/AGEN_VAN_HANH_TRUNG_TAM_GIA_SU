from datetime import datetime
from typing import Any, Literal

from app.schemas.base import APIModel

TutorStatus = Literal['active', 'inactive', 'pending', 'banned']
TeachingType = Literal['online', 'offline', 'both']


class TutorBase(APIModel):
    full_name: str
    phone: str
    email: str
    university: str = ''
    major: str = ''
    subjects: list[str] = []
    areas: list[str] = []
    experience_years: int = 0
    expected_salary: int = 0
    available_schedule: str = ''
    teaching_type: TeachingType = 'both'
    status: TutorStatus = 'pending'


class TutorCreate(TutorBase):
    pass


class TutorUpdate(TutorBase):
    pass


class TutorOut(TutorBase):
    id: str
    cv_url: str = ''
    profile_score: int = 80
    cv_analysis: dict[str, Any] | None = None
    created_at: datetime


class CVAnalysisOut(APIModel):
    full_name: str | None = None
    university: str | None = None
    major: str | None = None
    subjects: list[str] = []
    areas: list[str] = []
    experience_years: int = 0
    strengths: list[str] = []
    profile_score: int = 80
    summary: str = ''
