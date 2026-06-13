from app.models.application import Application
from app.models.class_model import ClassModel
from app.models.tutor import Tutor


def stringify_id(obj):
    if obj is None:
        return None
    data = {column.name: getattr(obj, column.name) for column in obj.__table__.columns}
    if 'id' in data:
        data['id'] = str(data['id'])
    if 'student_id' in data:
        data['student_id'] = str(data['student_id'])
    if 'tutor_id' in data:
        data['tutor_id'] = str(data['tutor_id'])
    if 'class_id' in data:
        data['class_id'] = str(data['class_id'])
    return data


def application_to_out(app: Application, tutor: Tutor, cls: ClassModel) -> dict:
    return {
        'id': str(app.id),
        'tutor_id': str(app.tutor_id),
        'tutor_name': tutor.full_name if tutor else 'Không rõ',
        'class_id': str(app.class_id),
        'class_code': cls.class_code if cls else 'Không rõ',
        'subject': cls.subject if cls else '',
        'area': cls.area if cls else '',
        'matching_score': app.matching_score,
        'status': app.status,
        'created_at': app.created_at,
    }
