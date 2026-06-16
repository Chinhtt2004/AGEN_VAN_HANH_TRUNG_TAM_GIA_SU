from datetime import datetime
from typing import Any, Literal

from pydantic import field_validator

from app.schemas.base import APIModel

TutorStatus = Literal['active', 'inactive', 'pending', 'banned']
TeachingType = Literal['online', 'offline', 'both']


def _normalize_list(value) -> list[str]:
    if value is None:
        return []
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    if isinstance(value, str):
        import re
        return [item.strip(' -•\t') for item in re.split(r'[\n;,]+', value) if item.strip(' -•\t')]
    return []


def _normalize_int(value, default: int = 0) -> int:
    try:
        if isinstance(value, str):
            import re
            match = re.search(r'-?\d+', value)
            value = match.group(0) if match else default
        return int(float(value))
    except (TypeError, ValueError):
        return default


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

    @field_validator('subjects', 'areas', mode='before')
    @classmethod
    def normalize_base_lists(cls, value):
        return _normalize_list(value)

    @field_validator('experience_years', 'expected_salary', mode='before')
    @classmethod
    def normalize_base_ints(cls, value):
        return _normalize_int(value)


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

    @field_validator('profile_score', mode='before')
    @classmethod
    def normalize_profile_score(cls, value):
        return _normalize_int(value, 80)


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

    @field_validator('subjects', 'areas', 'strengths', mode='before')
    @classmethod
    def normalize_string_lists(cls, value):
        return _normalize_list(value)

    @field_validator('experience_years', mode='before')
    @classmethod
    def normalize_experience_years(cls, value):
        return _normalize_int(value)

    @field_validator('profile_score', mode='before')
    @classmethod
    def normalize_profile_score_cv(cls, value):
        return max(0, min(100, _normalize_int(value, 80)))
