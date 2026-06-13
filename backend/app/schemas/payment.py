from datetime import datetime
from typing import Literal

from app.schemas.base import APIModel

PaymentStatus = Literal['unpaid', 'paid', 'refunded']
PaymentMethod = Literal['cash', 'bank_transfer', 'online_wallet', 'check']


class PaymentBase(APIModel):
    class_code: str
    tutor_name: str
    amount: int
    payment_status: PaymentStatus = 'unpaid'
    payment_method: PaymentMethod = 'bank_transfer'
    note: str = ''


class PaymentCreate(PaymentBase):
    pass


class PaymentUpdate(PaymentBase):
    pass


class PaymentOut(PaymentBase):
    id: str
    paid_at: datetime | None = None
    created_at: datetime
