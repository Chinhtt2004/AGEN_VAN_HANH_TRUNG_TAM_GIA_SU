from app.models.class_model import ClassModel
from app.models.tutor import Tutor


def _contains(source: str, target: str) -> bool:
    return target.lower().strip() in source.lower().strip() or source.lower().strip() in target.lower().strip()


def score_tutor_for_class(tutor: Tutor, cls: ClassModel) -> tuple[int, list[str]]:
    score = 0
    reasons: list[str] = []

    if any(_contains(subject, cls.subject) for subject in tutor.subjects):
        score += 30
        reasons.append(f'Trùng môn {cls.subject}')

    if any(_contains(area, cls.area) for area in tutor.areas):
        score += 20
        reasons.append(f'Phù hợp khu vực {cls.area}')

    if tutor.available_schedule and cls.schedule:
        common_markers = ['2', '3', '4', '5', '6', '7', 'cn', 'chủ nhật', 'tối', 'chiều', 'sáng']
        if any(marker in tutor.available_schedule.lower() and marker in cls.schedule.lower() for marker in common_markers):
            score += 20
            reasons.append('Lịch dạy có điểm trùng khớp')

    if tutor.expected_salary <= cls.salary:
        score += 15
        reasons.append('Mức lương mong muốn phù hợp học phí lớp')
    elif tutor.expected_salary <= int(cls.salary * 1.2):
        score += 8
        reasons.append('Mức lương gần phù hợp')

    exp_score = min(tutor.experience_years, 5) * 2
    if exp_score:
        score += exp_score
        reasons.append(f'{tutor.experience_years} năm kinh nghiệm')

    if tutor.status == 'active':
        score += 5
        reasons.append('Gia sư đang hoạt động')

    return min(score, 100), reasons


def build_explanation(tutor: Tutor, cls: ClassModel, score: int, reasons: list[str]) -> str:
    if not reasons:
        return f'{tutor.full_name} chưa có nhiều tiêu chí khớp với lớp {cls.class_code}.'
    return f'{tutor.full_name} phù hợp {score}% với lớp {cls.class_code} vì ' + ', '.join(reasons).lower() + '.'


def analyze_difficulty(cls: ClassModel, interested_count: int = 0, days_open: int = 0) -> dict:
    score = 0
    reasons: list[str] = []

    if days_open >= 5:
        score += 35
        reasons.append('Lớp đã tồn trên 5 ngày')
    elif days_open >= 3:
        score += 20
        reasons.append('Lớp đã tồn trên 3 ngày')

    if cls.salary < 200_000:
        score += 25
        reasons.append('Học phí thấp hơn mặt bằng')
    elif cls.salary < 300_000:
        score += 10
        reasons.append('Học phí chưa thật sự cạnh tranh')

    hard_keywords = ['xa', 'gấp', 'nữ', 'nam', 'ielts', 'ôn thi', 'cam kết']
    matched_keywords = [kw for kw in hard_keywords if kw in cls.requirement.lower()]
    if matched_keywords:
        score += min(len(matched_keywords) * 8, 24)
        reasons.append('Yêu cầu lớp có điều kiện đặc thù')

    if interested_count == 0:
        score += 20
        reasons.append('Chưa có gia sư quan tâm')
    elif interested_count <= 2:
        score += 10
        reasons.append('Ít gia sư quan tâm')

    if score >= 60:
        level = 'high'
    elif score >= 30:
        level = 'medium'
    else:
        level = 'low'

    if not reasons:
        reasons.append('Lớp hiện chưa có dấu hiệu khó giao rõ ràng')

    return {
        'difficulty_level': level,
        'score': min(score, 100),
        'reasons': reasons,
        'explanation': 'Lớp được đánh giá mức ' + level + ' vì ' + ', '.join(reasons).lower() + '.',
    }
