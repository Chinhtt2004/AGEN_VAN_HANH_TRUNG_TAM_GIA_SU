from datetime import datetime

from sqlalchemy.orm import Session

from app.core.database import Base, SessionLocal, engine
from app.core.security import get_password_hash
from app.models.application import Application
from app.models.class_model import ClassModel
from app.models.payment import Payment
from app.models.student import Student
from app.models.tutor import Tutor
from app.models.user import User


def seed(db: Session) -> None:
    if not db.query(User).filter(User.email == 'admin@example.com').first():
        db.add(User(email='admin@example.com', name='Admin Trung Tâm', password_hash=get_password_hash('admin123'), role='admin'))

    if db.query(Student).count() == 0:
        db.add_all([
            Student(parent_name='Nguyễn Văn A', phone='0912345678', student_name='Nguyễn Minh B', grade='10', subject='Toán', area='Hà Đông', learning_type='offline', schedule='Tối 2, 4, 6 - 18:00-19:30', budget=250000, status='finding_tutor', note='Cần bổ sung nền tảng đại số.'),
            Student(parent_name='Trần Thị C', phone='0987654321', student_name='Trần Ngọc D', grade='9', subject='Tiếng Anh', area='Thanh Xuân', learning_type='online', schedule='Tối 3, 5 - 19:00-20:00', budget=220000, status='assigned', note='Ôn thi vào 10.'),
            Student(parent_name='Lê Văn E', phone='0923456789', student_name='Lê Quang F', grade='8', subject='Vật lý', area='Cầu Giấy', learning_type='offline', schedule='Chiều thứ 7 - 14:00-15:30', budget=230000, status='new', note='Yếu phần cơ học.'),
        ])
        db.commit()

    if db.query(Tutor).count() == 0:
        db.add_all([
            Tutor(full_name='Phạm Huy Hoàn', phone='0978123456', email='hoan@example.com', university='ĐH Sư phạm Hà Nội', major='Sư phạm Toán', subjects=['Toán', 'Tin học'], areas=['Hà Đông', 'Thanh Xuân'], experience_years=5, expected_salary=230000, available_schedule='Tối 2, 4, 6 và cuối tuần', teaching_type='both', cv_url='', status='active', profile_score=95),
            Tutor(full_name='Võ Thị Thanh', phone='0965789012', email='thanh@example.com', university='ĐH Ngoại ngữ', major='Ngôn ngữ Anh', subjects=['Tiếng Anh', 'IELTS'], areas=['Thanh Xuân', 'Cầu Giấy'], experience_years=4, expected_salary=250000, available_schedule='Tối 3, 5 và Chủ nhật', teaching_type='both', cv_url='', status='active', profile_score=92),
            Tutor(full_name='Ngô Minh Tuấn', phone='0952345678', email='tuan@example.com', university='ĐH Khoa học Tự nhiên', major='Vật lý', subjects=['Vật lý', 'Hóa học'], areas=['Cầu Giấy', 'Nam Từ Liêm'], experience_years=3, expected_salary=220000, available_schedule='Chiều thứ 7, Chủ nhật', teaching_type='offline', cv_url='', status='pending', profile_score=85),
        ])
        db.commit()

    if db.query(ClassModel).count() == 0:
        db.add_all([
            ClassModel(class_code='C001-T-2026', student_id=1, subject='Toán', grade='10', area='Hà Đông', schedule='Tối 2, 4, 6 - 18:00-19:30', salary=250000, requirement='Có kinh nghiệm dạy lớp 10, giỏi đại số.', status='finding_tutor', difficulty_level='medium'),
            ClassModel(class_code='C002-E-2026', student_id=2, subject='Tiếng Anh', grade='9', area='Thanh Xuân', schedule='Tối 3, 5 - 19:00-20:00', salary=220000, requirement='Ôn tập chuẩn bị thi vào 10.', status='assigned', difficulty_level='low'),
            ClassModel(class_code='C003-P-2026', student_id=3, subject='Vật lý', grade='8', area='Cầu Giấy', schedule='Chiều thứ 7 - 14:00-15:30', salary=230000, requirement='Cần bổ sung phần cơ học, giải bài tập.', status='waiting_approval', difficulty_level='high'),
        ])
        db.commit()

    if db.query(Application).count() == 0:
        db.add_all([
            Application(tutor_id=1, class_id=1, matching_score=92, status='pending'),
            Application(tutor_id=2, class_id=2, matching_score=88, status='approved'),
            Application(tutor_id=3, class_id=3, matching_score=76, status='pending'),
        ])
        db.commit()

    if db.query(Payment).count() == 0:
        db.add_all([
            Payment(class_code='C002-E-2026', tutor_name='Võ Thị Thanh', amount=440000, payment_status='paid', payment_method='bank_transfer', paid_at=datetime.utcnow(), note='Phí nhận lớp đã thanh toán'),
            Payment(class_code='C003-P-2026', tutor_name='Ngô Minh Tuấn', amount=460000, payment_status='unpaid', payment_method='bank_transfer', paid_at=None, note='Chờ xác nhận'),
        ])
        db.commit()


def main() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed(db)
    finally:
        db.close()


if __name__ == '__main__':
    main()
