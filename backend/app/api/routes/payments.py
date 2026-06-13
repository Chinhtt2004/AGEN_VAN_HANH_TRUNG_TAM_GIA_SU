from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.payment import Payment
from app.schemas.payment import PaymentCreate, PaymentOut, PaymentUpdate
from app.services.serializers import stringify_id

router = APIRouter(prefix='/payments', tags=['payments'], dependencies=[Depends(get_current_user)])


@router.get('', response_model=list[PaymentOut])
def list_payments(db: Session = Depends(get_db)):
    return [stringify_id(item) for item in db.query(Payment).order_by(Payment.id.desc()).all()]


@router.get('/{payment_id}', response_model=PaymentOut)
def get_payment(payment_id: int, db: Session = Depends(get_db)):
    payment = db.get(Payment, payment_id)
    if not payment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Payment not found')
    return stringify_id(payment)


@router.post('', response_model=PaymentOut, status_code=status.HTTP_201_CREATED)
def create_payment(payload: PaymentCreate, db: Session = Depends(get_db)):
    payment = Payment(**payload.model_dump())
    if payload.payment_status == 'paid':
        payment.paid_at = datetime.utcnow()
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return stringify_id(payment)


@router.put('/{payment_id}', response_model=PaymentOut)
def update_payment(payment_id: int, payload: PaymentUpdate, db: Session = Depends(get_db)):
    payment = db.get(Payment, payment_id)
    if not payment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Payment not found')
    for key, value in payload.model_dump().items():
        setattr(payment, key, value)
    if payment.payment_status == 'paid' and payment.paid_at is None:
        payment.paid_at = datetime.utcnow()
    db.commit()
    db.refresh(payment)
    return stringify_id(payment)


@router.put('/{payment_id}/mark-paid', response_model=PaymentOut)
def mark_paid(payment_id: int, db: Session = Depends(get_db)):
    payment = db.get(Payment, payment_id)
    if not payment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Payment not found')
    payment.payment_status = 'paid'
    payment.paid_at = datetime.utcnow()
    db.commit()
    db.refresh(payment)
    return stringify_id(payment)
