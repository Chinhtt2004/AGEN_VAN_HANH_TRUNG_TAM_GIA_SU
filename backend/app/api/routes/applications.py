from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.application import Application
from app.models.class_model import ClassModel
from app.models.payment import Payment
from app.models.tutor import Tutor
from app.schemas.application import ApplicationCreate, ApplicationOut
from app.services.serializers import application_to_out

router = APIRouter(prefix='/applications', tags=['applications'], dependencies=[Depends(get_current_user)])


def _out(db: Session, app: Application) -> dict:
    tutor = db.get(Tutor, app.tutor_id)
    cls = db.get(ClassModel, app.class_id)
    return application_to_out(app, tutor, cls)


@router.get('', response_model=list[ApplicationOut])
def list_applications(db: Session = Depends(get_db)):
    apps = db.query(Application).order_by(Application.id.desc()).all()
    return [_out(db, app) for app in apps]


@router.get('/{application_id}', response_model=ApplicationOut)
def get_application(application_id: int, db: Session = Depends(get_db)):
    app = db.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Application not found')
    return _out(db, app)


@router.post('', response_model=ApplicationOut, status_code=status.HTTP_201_CREATED)
def create_application(payload: ApplicationCreate, db: Session = Depends(get_db)):
    tutor = db.get(Tutor, int(payload.tutor_id))
    cls = db.get(ClassModel, int(payload.class_id))
    if not tutor or not cls:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Tutor hoặc lớp không tồn tại')
    app = Application(
        tutor_id=int(payload.tutor_id),
        class_id=int(payload.class_id),
        matching_score=payload.matching_score,
        status=payload.status,
    )
    db.add(app)
    db.commit()
    db.refresh(app)
    return _out(db, app)


@router.put('/{application_id}/status', response_model=ApplicationOut)
def update_application_status(application_id: int, status_value: str, db: Session = Depends(get_db)):
    app = db.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Application not found')
    app.status = status_value
    if status_value == 'approved':
        cls = db.get(ClassModel, app.class_id)
        tutor = db.get(Tutor, app.tutor_id)
        if cls:
            cls.status = 'assigned'
        if cls and tutor:
            exists = db.query(Payment).filter(Payment.class_code == cls.class_code, Payment.tutor_name == tutor.full_name).first()
            if not exists:
                db.add(Payment(class_code=cls.class_code, tutor_name=tutor.full_name, amount=max(cls.salary * 2, 0), payment_status='unpaid', payment_method='bank_transfer', note='Tự động tạo khi duyệt giao lớp'))
    db.commit()
    db.refresh(app)
    return _out(db, app)
