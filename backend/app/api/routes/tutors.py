from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from pypdf import PdfReader
from docx import Document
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


def _ensure_list(value):
    if value is None:
        return []
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    if isinstance(value, str):
        import re
        return [item.strip(' -•\t') for item in re.split(r'[\n;,]+', value) if item.strip(' -•\t')]
    return []


def _ensure_int(value, default=0, min_value=None, max_value=None):
    try:
        if isinstance(value, str):
            import re
            match = re.search(r'-?\d+', value)
            value = match.group(0) if match else default
        result = int(float(value))
    except (TypeError, ValueError):
        result = default
    if min_value is not None:
        result = max(min_value, result)
    if max_value is not None:
        result = min(max_value, result)
    return result


def _normalize_cv_response(analysis: dict, tutor: Tutor) -> dict:
    return {
        'full_name': analysis.get('full_name') or tutor.full_name,
        'university': analysis.get('university') or tutor.university,
        'major': analysis.get('major') or tutor.major,
        'subjects': _ensure_list(analysis.get('subjects') or tutor.subjects),
        'areas': _ensure_list(analysis.get('areas') or tutor.areas),
        'experience_years': _ensure_int(analysis.get('experience_years'), tutor.experience_years, 0, 60),
        'strengths': _ensure_list(analysis.get('strengths')),
        'profile_score': _ensure_int(analysis.get('profile_score'), tutor.profile_score, 0, 100),
        'summary': str(analysis.get('summary') or ''),
    }


def _read_upload_text(file_path: Path) -> str:
    if not file_path.exists():
        return ''
    suffix = file_path.suffix.lower()
    try:
        if suffix == '.pdf':
            reader = PdfReader(str(file_path))
            return '\n'.join(page.extract_text() or '' for page in reader.pages).strip()
        if suffix == '.docx':
            document = Document(str(file_path))
            return '\n'.join(paragraph.text for paragraph in document.paragraphs).strip()
        if suffix in {'.txt', '.md', '.csv'}:
            return file_path.read_text(encoding='utf-8', errors='ignore').strip()
    except Exception:
        return ''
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
    analysis = _normalize_cv_response(analysis, tutor)
    tutor.cv_analysis = analysis
    tutor.profile_score = analysis['profile_score']

    db.add(AILog(type='cv_analysis', input={'tutor_id': tutor_id}, output=analysis))
    db.commit()
    return analysis
