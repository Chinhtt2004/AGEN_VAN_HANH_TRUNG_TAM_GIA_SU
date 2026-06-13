from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from pypdf import PdfReader
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.ai_log import AILog
from app.models.tutor import Tutor
from app.schemas.tutor import CVAnalysisOut, TutorCreate, TutorOut, TutorUpdate
from app.services.ai_tasks import parse_cv_text
from app.services.serializers import stringify_id

router = APIRouter(prefix='/tutors', tags=['tutors'], dependencies=[Depends(get_current_user)])


def _read_upload_text(file_path: Path) -> str:
    if not file_path.exists():
        return ''
    if file_path.suffix.lower() == '.pdf':
        reader = PdfReader(str(file_path))
        return '\n'.join(page.extract_text() or '' for page in reader.pages)
    if file_path.suffix.lower() in {'.txt', '.md', '.csv'}:
        return file_path.read_text(encoding='utf-8', errors='ignore')
    return ''


@router.get('', response_model=list[TutorOut])
def list_tutors(db: Session = Depends(get_db)):
    return [stringify_id(item) for item in db.query(Tutor).order_by(Tutor.id.desc()).all()]


@router.get('/{tutor_id}', response_model=TutorOut)
def get_tutor(tutor_id: int, db: Session = Depends(get_db)):
    tutor = db.get(Tutor, tutor_id)
    if not tutor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Tutor not found')
    return stringify_id(tutor)


@router.post('', response_model=TutorOut, status_code=status.HTTP_201_CREATED)
def create_tutor(payload: TutorCreate, db: Session = Depends(get_db)):
    tutor = Tutor(**payload.model_dump(), cv_url='', profile_score=80)
    db.add(tutor)
    db.commit()
    db.refresh(tutor)
    return stringify_id(tutor)


@router.put('/{tutor_id}', response_model=TutorOut)
def update_tutor(tutor_id: int, payload: TutorUpdate, db: Session = Depends(get_db)):
    tutor = db.get(Tutor, tutor_id)
    if not tutor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Tutor not found')
    for key, value in payload.model_dump().items():
        setattr(tutor, key, value)
    db.commit()
    db.refresh(tutor)
    return stringify_id(tutor)


@router.delete('/{tutor_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_tutor(tutor_id: int, db: Session = Depends(get_db)):
    tutor = db.get(Tutor, tutor_id)
    if not tutor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Tutor not found')
    db.delete(tutor)
    db.commit()
    return None


@router.post('/{tutor_id}/upload-cv', response_model=TutorOut)
def upload_cv(tutor_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    tutor = db.get(Tutor, tutor_id)
    if not tutor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Tutor not found')
    upload_dir = Path(settings.UPLOAD_DIR) / 'cv'
    upload_dir.mkdir(parents=True, exist_ok=True)
    safe_name = f'tutor_{tutor_id}_{file.filename}'.replace('/', '_').replace('\\', '_')
    file_path = upload_dir / safe_name
    file_path.write_bytes(file.file.read())
    tutor.cv_url = str(file_path)
    db.commit()
    db.refresh(tutor)
    return stringify_id(tutor)


@router.post('/{tutor_id}/analyze-cv', response_model=CVAnalysisOut)
def analyze_cv(tutor_id: int, db: Session = Depends(get_db)):
    tutor = db.get(Tutor, tutor_id)
    if not tutor:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Tutor not found')
    text = _read_upload_text(Path(tutor.cv_url)) if tutor.cv_url else ''
    analysis = parse_cv_text(
        text,
        {
            'full_name': tutor.full_name,
            'university': tutor.university,
            'major': tutor.major,
            'subjects': tutor.subjects,
            'areas': tutor.areas,
            'experience_years': tutor.experience_years,
            'profile_score': tutor.profile_score,
        },
    )
    tutor.cv_analysis = analysis
    tutor.profile_score = int(analysis.get('profile_score') or tutor.profile_score)
    db.add(AILog(type='cv_analysis', input={'tutor_id': tutor_id}, output=analysis))
    db.commit()
    return analysis
