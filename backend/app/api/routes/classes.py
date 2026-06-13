from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.ai_log import AILog
from app.models.application import Application
from app.models.class_model import ClassModel
from app.models.tutor import Tutor
from app.schemas.class_schema import ClassCreate, ClassOut, ClassUpdate, DifficultyAnalysisOut, MatchedTutorOut
from app.services.matching import analyze_difficulty, build_explanation, score_tutor_for_class
from app.services.serializers import stringify_id

router = APIRouter(prefix='/classes', tags=['classes'], dependencies=[Depends(get_current_user)])


@router.get('', response_model=list[ClassOut])
def list_classes(db: Session = Depends(get_db)):
    return [stringify_id(item) for item in db.query(ClassModel).order_by(ClassModel.id.desc()).all()]


@router.get('/{class_id}', response_model=ClassOut)
def get_class(class_id: int, db: Session = Depends(get_db)):
    cls = db.get(ClassModel, class_id)
    if not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Class not found')
    return stringify_id(cls)


@router.post('', response_model=ClassOut, status_code=status.HTTP_201_CREATED)
def create_class(payload: ClassCreate, db: Session = Depends(get_db)):
    existing = db.query(ClassModel).filter(ClassModel.class_code == payload.class_code).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Mã lớp đã tồn tại')
    cls = ClassModel(**payload.model_dump())
    db.add(cls)
    db.commit()
    db.refresh(cls)
    return stringify_id(cls)


@router.put('/{class_id}', response_model=ClassOut)
def update_class(class_id: int, payload: ClassUpdate, db: Session = Depends(get_db)):
    cls = db.get(ClassModel, class_id)
    if not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Class not found')
    for key, value in payload.model_dump().items():
        setattr(cls, key, value)
    db.commit()
    db.refresh(cls)
    return stringify_id(cls)


@router.delete('/{class_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_class(class_id: int, db: Session = Depends(get_db)):
    cls = db.get(ClassModel, class_id)
    if not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Class not found')
    db.delete(cls)
    db.commit()
    return None


@router.post('/{class_id}/match-tutors', response_model=list[MatchedTutorOut])
def match_tutors(class_id: int, db: Session = Depends(get_db)):
    cls = db.get(ClassModel, class_id)
    if not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Class not found')
    tutors = db.query(Tutor).filter(Tutor.status.in_(['active', 'pending'])).all()
    results = []
    for tutor in tutors:
        score, reasons = score_tutor_for_class(tutor, cls)
        if score > 0:
            results.append(
                {
                    'id': str(tutor.id),
                    'name': tutor.full_name,
                    'subjects': tutor.subjects,
                    'area': ', '.join(tutor.areas),
                    'experience': tutor.experience_years,
                    'score': score,
                    'reasons': reasons,
                    'explanation': build_explanation(tutor, cls, score, reasons),
                }
            )
    return sorted(results, key=lambda item: item['score'], reverse=True)[:10]


@router.post('/{class_id}/analyze-difficulty', response_model=DifficultyAnalysisOut)
def analyze_class_difficulty(class_id: int, db: Session = Depends(get_db)):
    cls = db.get(ClassModel, class_id)
    if not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Class not found')
    interested_count = db.query(Application).filter(Application.class_id == class_id).count()
    days_open = max((datetime.utcnow() - cls.created_at).days, 0)
    analysis = analyze_difficulty(cls, interested_count=interested_count, days_open=days_open)
    cls.difficulty_level = analysis['difficulty_level']
    if analysis['difficulty_level'] == 'high' and cls.status in {'new', 'finding_tutor', 'waiting_approval'}:
        cls.status = 'difficult'
    db.add(AILog(type='difficulty_analysis', input={'class_id': class_id}, output=analysis))
    db.commit()
    return analysis
