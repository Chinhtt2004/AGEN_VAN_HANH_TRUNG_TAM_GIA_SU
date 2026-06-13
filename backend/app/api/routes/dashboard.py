from collections import Counter
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.class_model import ClassModel
from app.models.payment import Payment
from app.models.student import Student
from app.models.tutor import Tutor

router = APIRouter(prefix='/dashboard', tags=['dashboard'], dependencies=[Depends(get_current_user)])


@router.get('/overview')
def overview(db: Session = Depends(get_db)):
    classes = db.query(ClassModel).all()
    payments = db.query(Payment).all()
    current_month = datetime.utcnow().month
    current_year = datetime.utcnow().year
    monthly_revenue = sum(
        p.amount for p in payments
        if p.payment_status == 'paid' and p.paid_at and p.paid_at.month == current_month and p.paid_at.year == current_year
    )
    return {
        'students': db.query(Student).count(),
        'tutors': db.query(Tutor).count(),
        'waitingClasses': sum(1 for cls in classes if cls.status in {'finding_tutor', 'waiting_approval', 'new', 'difficult'}),
        'assignedClasses': sum(1 for cls in classes if cls.status == 'assigned'),
        'difficultClasses': sum(1 for cls in classes if cls.difficulty_level == 'high' or cls.status == 'difficult'),
        'monthlyRevenue': monthly_revenue,
        'unpaidPayments': sum(1 for p in payments if p.payment_status == 'unpaid'),
    }


@router.get('/class-status')
def class_status(db: Session = Depends(get_db)):
    counts = Counter(cls.status for cls in db.query(ClassModel).all())
    return [{'name': key, 'value': value} for key, value in counts.items()]


@router.get('/subject-demand')
def subject_demand(db: Session = Depends(get_db)):
    counts = Counter(cls.subject for cls in db.query(ClassModel).all())
    return [{'name': key, 'demand': value} for key, value in counts.most_common(10)]


@router.get('/revenue')
def revenue(db: Session = Depends(get_db)):
    payments = db.query(Payment).filter(Payment.payment_status == 'paid').all()
    buckets: dict[str, int] = {}
    for payment in payments:
        if not payment.paid_at:
            continue
        key = payment.paid_at.strftime('Tháng %m/%Y')
        buckets[key] = buckets.get(key, 0) + payment.amount
    return [{'month': key, 'revenue': value} for key, value in buckets.items()]
