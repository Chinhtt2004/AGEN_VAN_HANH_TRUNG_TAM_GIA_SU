from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Tutor(Base):
    __tablename__ = 'tutors'

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    phone: Mapped[str] = mapped_column(String(50), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    university: Mapped[str] = mapped_column(String(255), default='', nullable=False)
    major: Mapped[str] = mapped_column(String(255), default='', nullable=False)
    subjects: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    areas: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    experience_years: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    expected_salary: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    available_schedule: Mapped[str] = mapped_column(String(255), default='', nullable=False)
    teaching_type: Mapped[str] = mapped_column(String(20), default='both', nullable=False)
    cv_url: Mapped[str] = mapped_column(Text, default='', nullable=False)
    status: Mapped[str] = mapped_column(String(50), default='pending', nullable=False, index=True)
    profile_score: Mapped[int] = mapped_column(Integer, default=80, nullable=False)
    cv_analysis: Mapped[dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
