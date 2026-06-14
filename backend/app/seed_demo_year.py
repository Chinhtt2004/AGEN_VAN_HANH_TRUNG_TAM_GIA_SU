"""Seed 1 year of realistic demo data for AI Tutor Center.

Usage inside Docker container:
    python -m app.seed_demo_year --reset

Usage from host after `docker compose up -d`:
    docker compose exec backend python -m app.seed_demo_year --reset

The script keeps admin users, clears business demo data when --reset is passed,
and then creates students, tutors, classes, applications, payments and AI logs
spread across the last 12 months so dashboards look like the system has been
operating for about one year.
"""

from __future__ import annotations

import argparse
import random
from dataclasses import dataclass
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.core.database import Base, SessionLocal, engine
from app.core.security import get_password_hash
from app.models.ai_log import AILog
from app.models.application import Application
from app.models.class_model import ClassModel
from app.models.payment import Payment
from app.models.student import Student
from app.models.tutor import Tutor
from app.models.user import User
from app.services.matching import analyze_difficulty, score_tutor_for_class

RANDOM_SEED = 20260614


@dataclass(frozen=True)
class SubjectProfile:
    subject: str
    grade_choices: list[str]
    majors: list[str]
    universities: list[str]
    requirements: list[str]
    min_salary: int
    max_salary: int


FIRST_NAMES = [
    'Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ',
    'Ngô', 'Dương', 'Lý', 'Mai', 'Tạ', 'Đinh', 'Phan', 'Chu', 'Cao', 'Võ'
]
MIDDLE_NAMES = ['Văn', 'Thị', 'Minh', 'Anh', 'Gia', 'Quang', 'Hải', 'Thanh', 'Thu', 'Ngọc', 'Hữu', 'Khánh']
LAST_NAMES = [
    'An', 'Bình', 'Châu', 'Dũng', 'Dương', 'Hà', 'Hạnh', 'Hiếu', 'Huy', 'Khánh',
    'Linh', 'Long', 'Mai', 'Nam', 'Ngân', 'Phúc', 'Quân', 'Thảo', 'Trang', 'Tuấn',
    'Vy', 'Yến', 'Kiên', 'Tùng', 'Sơn', 'Khoa', 'My', 'Nhi', 'Đức', 'Hưng'
]
AREAS = [
    'Hà Đông', 'Thanh Xuân', 'Cầu Giấy', 'Nam Từ Liêm', 'Bắc Từ Liêm', 'Đống Đa',
    'Hai Bà Trưng', 'Hoàng Mai', 'Long Biên', 'Ba Đình', 'Tây Hồ', 'Hoàn Kiếm',
    'Gia Lâm', 'Đông Anh', 'Hoài Đức', 'Thanh Trì'
]
SCHEDULES = [
    'Tối 2, 4, 6 - 18:00-19:30',
    'Tối 3, 5 - 19:00-20:30',
    'Tối 2, 5 - 19:30-21:00',
    'Chiều thứ 7 - 14:00-15:30',
    'Sáng Chủ nhật - 09:00-10:30',
    'Tối 4, 7 - 18:30-20:00',
    'Chiều 3, 6 - 16:30-18:00',
    'Tối Chủ nhật - 19:00-20:30',
    'Linh hoạt 2 buổi/tuần',
]
PAYMENT_METHODS = ['bank_transfer', 'cash', 'online_wallet']
AI_LOG_TYPES = ['marketing', 'chatbot', 'cv_parse', 'matching', 'difficulty_analysis']

SUBJECTS: list[SubjectProfile] = [
    SubjectProfile(
        subject='Toán',
        grade_choices=['6', '7', '8', '9', '10', '11', '12'],
        majors=['Sư phạm Toán', 'Toán ứng dụng', 'Khoa học dữ liệu', 'Công nghệ thông tin'],
        universities=['ĐH Sư phạm Hà Nội', 'ĐH Khoa học Tự nhiên', 'ĐH Bách khoa Hà Nội', 'Học viện Bưu chính Viễn thông'],
        requirements=['Củng cố mất gốc đại số', 'Ôn thi vào 10', 'Luyện đề học kỳ', 'Cần gia sư kiên nhẫn', 'Ưu tiên sinh viên sư phạm'],
        min_salary=180_000,
        max_salary=350_000,
    ),
    SubjectProfile(
        subject='Tiếng Anh',
        grade_choices=['3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
        majors=['Ngôn ngữ Anh', 'Sư phạm Tiếng Anh', 'Biên phiên dịch', 'TESOL'],
        universities=['ĐH Ngoại ngữ', 'ĐH Hà Nội', 'ĐH Sư phạm Hà Nội', 'ĐH Ngoại thương'],
        requirements=['Luyện giao tiếp', 'Ôn ngữ pháp cơ bản', 'Ôn thi vào 10', 'Luyện IELTS nền tảng', 'Cần phát âm chuẩn'],
        min_salary=180_000,
        max_salary=420_000,
    ),
    SubjectProfile(
        subject='Vật lý',
        grade_choices=['8', '9', '10', '11', '12'],
        majors=['Vật lý', 'Sư phạm Vật lý', 'Kỹ thuật điện', 'Cơ điện tử'],
        universities=['ĐH Khoa học Tự nhiên', 'ĐH Bách khoa Hà Nội', 'ĐH Sư phạm Hà Nội'],
        requirements=['Bổ sung phần cơ học', 'Luyện bài tập điện học', 'Ôn thi học kỳ', 'Cần giải thích dễ hiểu'],
        min_salary=200_000,
        max_salary=360_000,
    ),
    SubjectProfile(
        subject='Hóa học',
        grade_choices=['8', '9', '10', '11', '12'],
        majors=['Hóa học', 'Sư phạm Hóa học', 'Công nghệ Hóa học', 'Dược học'],
        universities=['ĐH Khoa học Tự nhiên', 'ĐH Sư phạm Hà Nội', 'ĐH Dược Hà Nội'],
        requirements=['Mất gốc hóa cơ bản', 'Luyện phương trình phản ứng', 'Ôn thi vào 10 chuyên', 'Cần hệ thống lý thuyết'],
        min_salary=200_000,
        max_salary=380_000,
    ),
    SubjectProfile(
        subject='Ngữ văn',
        grade_choices=['6', '7', '8', '9', '10', '11', '12'],
        majors=['Sư phạm Ngữ văn', 'Văn học', 'Báo chí', 'Truyền thông'],
        universities=['ĐH Sư phạm Hà Nội', 'ĐH Khoa học Xã hội và Nhân văn', 'Học viện Báo chí'],
        requirements=['Rèn kỹ năng viết văn', 'Ôn thi vào 10', 'Phân tích tác phẩm', 'Cần gia sư nữ nhẹ nhàng'],
        min_salary=180_000,
        max_salary=330_000,
    ),
    SubjectProfile(
        subject='Tin học',
        grade_choices=['6', '7', '8', '9', '10', '11', '12'],
        majors=['Công nghệ thông tin', 'Khoa học máy tính', 'Kỹ thuật phần mềm', 'An toàn thông tin'],
        universities=['Học viện Bưu chính Viễn thông', 'ĐH Bách khoa Hà Nội', 'ĐH Công nghệ - ĐHQGHN'],
        requirements=['Học Python cơ bản', 'Luyện tư duy lập trình', 'Ôn thi tin học trẻ', 'Cần gia sư có laptop'],
        min_salary=220_000,
        max_salary=450_000,
    ),
]


def random_name() -> str:
    return f'{random.choice(FIRST_NAMES)} {random.choice(MIDDLE_NAMES)} {random.choice(LAST_NAMES)}'


def random_phone(index: int) -> str:
    prefix = random.choice(['091', '092', '093', '096', '097', '098', '032', '033', '034', '035', '036', '037', '038', '039'])
    return f'{prefix}{index:07d}'[-10:]


def random_created_at(months_back: int = 12) -> datetime:
    now = datetime.utcnow()
    start = now - timedelta(days=365)
    delta_days = (now - start).days
    return start + timedelta(days=random.randint(0, delta_days), hours=random.randint(8, 22), minutes=random.randint(0, 59))


def month_bucket_dates() -> list[datetime]:
    now = datetime.utcnow()
    dates: list[datetime] = []
    for i in range(11, -1, -1):
        base = now - timedelta(days=30 * i)
        dates.append(base.replace(day=min(base.day, 25), hour=10, minute=0, second=0, microsecond=0))
    return dates


def salary_for(profile: SubjectProfile) -> int:
    value = random.randrange(profile.min_salary, profile.max_salary + 1, 10_000)
    return int(round(value / 10_000) * 10_000)


def choose_profile() -> SubjectProfile:
    weights = [30, 24, 12, 12, 12, 10]
    return random.choices(SUBJECTS, weights=weights, k=1)[0]


def reset_business_data(db: Session) -> None:
    # Delete children first because some tables reference others.
    for model in (AILog, Payment, Application, ClassModel, Student, Tutor):
        db.query(model).delete(synchronize_session=False)
    db.commit()


def ensure_admin(db: Session) -> None:
    admin = db.query(User).filter(User.email == 'admin@example.com').first()
    if not admin:
        db.add(
            User(
                email='admin@example.com',
                name='Admin Trung Tâm',
                password_hash=get_password_hash('admin123'),
                role='admin',
                created_at=datetime.utcnow() - timedelta(days=390),
            )
        )
        db.commit()


def seed_tutors(db: Session, count: int) -> list[Tutor]:
    tutors: list[Tutor] = []
    for i in range(1, count + 1):
        primary = choose_profile()
        secondary = random.choice([p for p in SUBJECTS if p.subject != primary.subject])
        subjects = [primary.subject]
        if random.random() < 0.35:
            subjects.append(secondary.subject)
        areas = random.sample(AREAS, k=random.randint(2, 4))
        exp = random.choices([0, 1, 2, 3, 4, 5, 6, 7], weights=[5, 10, 18, 22, 18, 14, 8, 5], k=1)[0]
        status = random.choices(['active', 'pending', 'inactive', 'banned'], weights=[78, 12, 8, 2], k=1)[0]
        profile_score = max(55, min(99, 68 + exp * 4 + random.randint(-8, 12)))
        tutor = Tutor(
            full_name=random_name(),
            phone=random_phone(50_000 + i),
            email=f'tutor{i:03d}@demo.local',
            university=random.choice(primary.universities),
            major=random.choice(primary.majors),
            subjects=subjects,
            areas=areas,
            experience_years=exp,
            expected_salary=salary_for(primary),
            available_schedule=random.choice(SCHEDULES),
            teaching_type=random.choices(['online', 'offline', 'both'], weights=[18, 42, 40], k=1)[0],
            cv_url=f'uploads/demo_cv/tutor_{i:03d}.pdf',
            status=status,
            profile_score=profile_score,
            cv_analysis={
                'full_name': '',
                'university': '',
                'major': '',
                'subjects': subjects,
                'areas': areas,
                'experience_years': exp,
                'strengths': random.sample([
                    'Có kinh nghiệm kèm học sinh mất gốc',
                    'Biết xây dựng lộ trình học cá nhân hóa',
                    'Giao tiếp tốt với phụ huynh',
                    'Có tài liệu luyện đề riêng',
                    'Theo sát tiến độ từng buổi học',
                ], k=3),
                'profile_score': profile_score,
                'summary': 'Hồ sơ demo đã được AI phân tích và chuẩn hóa dữ liệu.',
            },
            created_at=random_created_at(),
        )
        tutors.append(tutor)
    db.add_all(tutors)
    db.commit()
    for tutor in tutors:
        db.refresh(tutor)
        if tutor.cv_analysis:
            tutor.cv_analysis['full_name'] = tutor.full_name
            tutor.cv_analysis['university'] = tutor.university
            tutor.cv_analysis['major'] = tutor.major
    db.commit()
    return tutors


def seed_students(db: Session, count: int) -> list[Student]:
    students: list[Student] = []
    for i in range(1, count + 1):
        profile = choose_profile()
        created_at = random_created_at()
        status = random.choices(['assigned', 'finding_tutor', 'new', 'cancelled'], weights=[62, 22, 10, 6], k=1)[0]
        student = Student(
            parent_name=random_name(),
            phone=random_phone(10_000 + i),
            student_name=random_name().split(' ', 1)[1],
            grade=random.choice(profile.grade_choices),
            subject=profile.subject,
            area=random.choice(AREAS),
            learning_type=random.choices(['offline', 'online'], weights=[72, 28], k=1)[0],
            schedule=random.choice(SCHEDULES),
            budget=salary_for(profile),
            status=status,
            note=random.choice([
                'Phụ huynh cần tư vấn kỹ trước khi chốt lịch.',
                'Học sinh cần củng cố kiến thức nền.',
                'Ưu tiên gia sư có kinh nghiệm dạy cùng khối lớp.',
                'Gia đình muốn học thử trước 1 buổi.',
                'Cần báo cáo tiến độ sau mỗi tuần.',
            ]),
            created_at=created_at,
        )
        students.append(student)
    db.add_all(students)
    db.commit()
    for student in students:
        db.refresh(student)
    return students


def seed_classes(db: Session, students: list[Student], count: int) -> list[ClassModel]:
    classes: list[ClassModel] = []
    used_students = random.sample(students, k=min(count, len(students)))
    for i, student in enumerate(used_students, start=1):
        profile = next((p for p in SUBJECTS if p.subject == student.subject), choose_profile())
        created_at = student.created_at + timedelta(days=random.randint(0, 7), hours=random.randint(1, 8))
        if created_at > datetime.utcnow():
            created_at = datetime.utcnow() - timedelta(days=random.randint(0, 7))
        status = random.choices(
            ['completed', 'in_progress', 'assigned', 'finding_tutor', 'waiting_approval', 'new', 'cancelled', 'difficult'],
            weights=[34, 20, 16, 13, 7, 4, 4, 2],
            k=1,
        )[0]
        days_open = max((datetime.utcnow() - created_at).days, 0)
        salary = max(student.budget, salary_for(profile))
        if status == 'difficult' or random.random() < 0.1:
            salary = max(150_000, int(salary * random.uniform(0.72, 0.88)))
        difficulty = 'low'
        if status in {'difficult', 'finding_tutor', 'waiting_approval', 'new'}:
            fake_cls = type('TmpClass', (), {'salary': salary, 'requirement': random.choice(profile.requirements)})()
            # Estimate via simple rules here; detailed update happens after applications.
            if days_open >= 5 or salary < 200_000 or status == 'difficult':
                difficulty = random.choices(['medium', 'high'], weights=[35, 65], k=1)[0]
            elif days_open >= 3:
                difficulty = 'medium'
        code_suffix = profile.subject[:1].upper().replace('T', 'T')
        class_model = ClassModel(
            class_code=f'L{i:04d}-{code_suffix}-{created_at.year}',
            student_id=student.id,
            subject=student.subject,
            grade=student.grade,
            area=student.area,
            schedule=student.schedule,
            salary=salary,
            requirement=random.choice(profile.requirements),
            status=status,
            difficulty_level=difficulty,
            created_at=created_at,
        )
        classes.append(class_model)
    db.add_all(classes)
    db.commit()
    for cls in classes:
        db.refresh(cls)
    return classes


def find_candidate_tutors(tutors: list[Tutor], cls: ClassModel) -> list[tuple[Tutor, int]]:
    scored: list[tuple[Tutor, int]] = []
    for tutor in tutors:
        if tutor.status not in {'active', 'pending'}:
            continue
        score, _ = score_tutor_for_class(tutor, cls)
        if score >= 25:
            scored.append((tutor, score))
    scored.sort(key=lambda item: item[1], reverse=True)
    return scored[:8]


def seed_applications_and_payments(db: Session, tutors: list[Tutor], classes: list[ClassModel]) -> tuple[list[Application], list[Payment]]:
    applications: list[Application] = []
    payments: list[Payment] = []
    for cls in classes:
        candidates = find_candidate_tutors(tutors, cls)
        if not candidates:
            continue
        if cls.status in {'completed', 'in_progress', 'assigned'}:
            app_count = random.randint(1, min(4, len(candidates)))
            approved_idx = 0
        elif cls.status in {'waiting_approval'}:
            app_count = random.randint(1, min(3, len(candidates)))
            approved_idx = None
        elif cls.status in {'finding_tutor', 'new', 'difficult'}:
            app_count = random.randint(0, min(2, len(candidates)))
            approved_idx = None
        else:
            app_count = random.randint(0, min(2, len(candidates)))
            approved_idx = None

        chosen = candidates[:app_count]
        for idx, (tutor, score) in enumerate(chosen):
            if approved_idx is not None and idx == approved_idx:
                app_status = 'approved'
            elif cls.status == 'cancelled':
                app_status = random.choice(['rejected', 'withdrawn'])
            else:
                app_status = random.choices(['pending', 'rejected', 'withdrawn'], weights=[60, 28, 12], k=1)[0]
            created_at = min(datetime.utcnow(), cls.created_at + timedelta(days=random.randint(0, 8), hours=random.randint(1, 12)))
            application = Application(
                tutor_id=tutor.id,
                class_id=cls.id,
                matching_score=max(35, min(100, score + random.randint(-7, 8))),
                status=app_status,
                created_at=created_at,
            )
            applications.append(application)

            if app_status == 'approved':
                paid = cls.status in {'completed', 'in_progress', 'assigned'} and random.random() < 0.87
                paid_at = None
                payment_status = 'unpaid'
                if paid:
                    paid_at = min(datetime.utcnow(), created_at + timedelta(days=random.randint(0, 5), hours=random.randint(2, 10)))
                    payment_status = 'paid'
                elif random.random() < 0.04:
                    payment_status = 'refunded'
                    paid_at = min(datetime.utcnow(), created_at + timedelta(days=random.randint(1, 10)))
                payments.append(
                    Payment(
                        class_code=cls.class_code,
                        tutor_name=tutor.full_name,
                        amount=max(cls.salary * 2, 300_000),
                        payment_status=payment_status,
                        payment_method=random.choice(PAYMENT_METHODS),
                        paid_at=paid_at,
                        note=random.choice([
                            'Phí nhận lớp theo chính sách trung tâm.',
                            'Gia sư chuyển khoản sau khi nhận thông tin phụ huynh.',
                            'Đã đối soát với admin.',
                            'Chờ xác nhận giao dịch từ gia sư.',
                        ]),
                        created_at=created_at,
                    )
                )

    db.add_all(applications)
    db.add_all(payments)
    db.commit()
    for item in applications:
        db.refresh(item)
    for item in payments:
        db.refresh(item)
    return applications, payments


def update_difficulty_after_applications(db: Session, classes: list[ClassModel], applications: list[Application]) -> None:
    by_class: dict[int, int] = {}
    for app in applications:
        by_class[app.class_id] = by_class.get(app.class_id, 0) + 1
    now = datetime.utcnow()
    for cls in classes:
        if cls.status in {'completed', 'in_progress', 'assigned', 'cancelled'}:
            continue
        days_open = max((now - cls.created_at).days, 0)
        analysis = analyze_difficulty(cls, interested_count=by_class.get(cls.id, 0), days_open=days_open)
        cls.difficulty_level = analysis['difficulty_level']
        if analysis['difficulty_level'] == 'high' and cls.status in {'new', 'finding_tutor', 'waiting_approval'}:
            cls.status = 'difficult'
    db.commit()


def seed_ai_logs(db: Session, students: list[Student], tutors: list[Tutor], classes: list[ClassModel], count: int) -> list[AILog]:
    logs: list[AILog] = []
    for i in range(count):
        log_type = random.choice(AI_LOG_TYPES)
        created_at = random_created_at()
        if log_type == 'marketing':
            cls = random.choice(classes)
            input_data = {
                'type': 'recruit_tutor',
                'subject': cls.subject,
                'grade': cls.grade,
                'area': cls.area,
                'salary': cls.salary,
                'schedule': cls.schedule,
                'requirement': cls.requirement,
                'tone': random.choice(['friendly', 'professional', 'short', 'attractive']),
            }
            output_data = {
                'caption': f'🎓 Cần gia sư {cls.subject} lớp {cls.grade} tại {cls.area}. Lịch: {cls.schedule}. Học phí: {cls.salary:,}đ/buổi.',
                'hashtags': '#GiaSu #TrungTamGiaSu #DayKem',
                'title_suggestions': [f'Cần gia sư {cls.subject} lớp {cls.grade}', f'Lớp mới tại {cls.area}'],
            }
        elif log_type == 'chatbot':
            student = random.choice(students)
            input_data = {'message': f'Tôi cần tìm gia sư {student.subject} cho con lớp {student.grade} ở {student.area}', 'customer_type': 'parent'}
            output_data = {
                'reply': 'Em đã tiếp nhận nhu cầu. Trung tâm sẽ gợi ý gia sư phù hợp và liên hệ lại sớm ạ.',
                'intent': 'create_student_lead',
                'extracted_data': {
                    'subject': student.subject,
                    'grade': student.grade,
                    'area': student.area,
                    'schedule': student.schedule,
                    'budget': student.budget,
                },
            }
        elif log_type == 'cv_parse':
            tutor = random.choice(tutors)
            input_data = {'tutor_id': tutor.id, 'cv_url': tutor.cv_url}
            output_data = tutor.cv_analysis or {'profile_score': tutor.profile_score, 'subjects': tutor.subjects}
        elif log_type == 'matching':
            cls = random.choice(classes)
            candidates = find_candidate_tutors(tutors, cls)[:3]
            input_data = {'class_id': cls.id, 'class_code': cls.class_code}
            output_data = {
                'top_matches': [
                    {'tutor_id': tutor.id, 'tutor_name': tutor.full_name, 'score': score}
                    for tutor, score in candidates
                ]
            }
        else:
            cls = random.choice(classes)
            interested_count = random.randint(0, 4)
            days_open = max((datetime.utcnow() - cls.created_at).days, 0)
            input_data = {'class_id': cls.id, 'class_code': cls.class_code, 'interested_count': interested_count, 'days_open': days_open}
            output_data = analyze_difficulty(cls, interested_count=interested_count, days_open=days_open)
        logs.append(AILog(type=log_type, input=input_data, output=output_data, created_at=created_at))
    db.add_all(logs)
    db.commit()
    return logs


def seed_monthly_extra_payments(db: Session, payments: list[Payment], classes: list[ClassModel], tutors: list[Tutor]) -> None:
    """Ensure every month has visible revenue in dashboard charts."""
    existing_paid_months = {p.paid_at.strftime('%Y-%m') for p in payments if p.payment_status == 'paid' and p.paid_at}
    extras: list[Payment] = []
    for idx, month_date in enumerate(month_bucket_dates(), start=1):
        key = month_date.strftime('%Y-%m')
        if key in existing_paid_months:
            continue
        cls = random.choice(classes)
        tutor = random.choice(tutors)
        paid_at = month_date + timedelta(days=random.randint(0, 5), hours=random.randint(9, 18))
        extras.append(
            Payment(
                class_code=cls.class_code,
                tutor_name=tutor.full_name,
                amount=random.randrange(350_000, 900_000, 50_000),
                payment_status='paid',
                payment_method='bank_transfer',
                paid_at=paid_at,
                note='Giao dịch demo bổ sung để biểu đồ doanh thu đủ 12 tháng.',
                created_at=paid_at - timedelta(days=random.randint(0, 2)),
            )
        )
    if extras:
        db.add_all(extras)
        db.commit()


def seed_demo_year(db: Session, students_count: int, tutors_count: int, classes_count: int, ai_logs_count: int, reset: bool) -> None:
    random.seed(RANDOM_SEED)
    Base.metadata.create_all(bind=engine)
    if reset:
        reset_business_data(db)
    ensure_admin(db)

    if not reset and (db.query(Student).count() > 20 or db.query(ClassModel).count() > 20):
        print('Demo data seems to exist. Use --reset to recreate it.')
        return

    tutors = seed_tutors(db, tutors_count)
    students = seed_students(db, students_count)
    classes = seed_classes(db, students, min(classes_count, len(students)))
    applications, payments = seed_applications_and_payments(db, tutors, classes)
    update_difficulty_after_applications(db, classes, applications)
    seed_ai_logs(db, students, tutors, classes, ai_logs_count)
    seed_monthly_extra_payments(db, payments, classes, tutors)

    print('Demo data generated successfully:')
    print(f'- Users: {db.query(User).count()}')
    print(f'- Students: {db.query(Student).count()}')
    print(f'- Tutors: {db.query(Tutor).count()}')
    print(f'- Classes: {db.query(ClassModel).count()}')
    print(f'- Applications: {db.query(Application).count()}')
    print(f'- Payments: {db.query(Payment).count()}')
    print(f'- AI logs: {db.query(AILog).count()}')
    print('Login: admin@example.com / admin123')


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description='Seed 1 year of demo data for AI Tutor Center')
    parser.add_argument('--reset', action='store_true', help='Clear business tables before seeding')
    parser.add_argument('--students', type=int, default=180, help='Number of students/leads to create')
    parser.add_argument('--tutors', type=int, default=85, help='Number of tutors to create')
    parser.add_argument('--classes', type=int, default=220, help='Number of classes to create')
    parser.add_argument('--ai-logs', type=int, default=420, help='Number of AI logs to create')
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    db = SessionLocal()
    try:
        seed_demo_year(
            db=db,
            students_count=args.students,
            tutors_count=args.tutors,
            classes_count=args.classes,
            ai_logs_count=args.ai_logs,
            reset=args.reset,
        )
    finally:
        db.close()


if __name__ == '__main__':
    main()
