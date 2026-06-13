from app.services.ai_provider import ai_provider


def generate_marketing_content(payload: dict) -> dict:
    subject = payload.get('subject') or 'môn học phù hợp'
    grade = payload.get('grade') or ''
    area = payload.get('area') or 'khu vực trung tâm hỗ trợ'
    salary = payload.get('salary') or ''
    schedule = payload.get('schedule') or 'lịch linh hoạt'
    requirement = payload.get('requirement') or 'gia sư có trách nhiệm, truyền đạt dễ hiểu'
    tone = payload.get('tone') or 'friendly'

    fallback = {
        'caption': f'🎓 CẦN GIA SƯ {subject.upper()} {grade}\n\n📍 Khu vực: {area}\n⏰ Lịch học: {schedule}\n💰 Học phí: {salary if salary else "Trao đổi"}\n✅ Yêu cầu: {requirement}\n\nGia sư quan tâm vui lòng liên hệ trung tâm để nhận lớp.',
        'hashtags': '#GiaSu #DayKem #TrungTamGiaSu #HocTap',
        'title_suggestions': [
            f'Cần gia sư {subject} {grade} tại {area}',
            f'Tuyển gia sư {subject} nhận lớp mới',
            f'Lớp {subject} {grade} cần gia sư phù hợp',
        ],
    }

    return ai_provider.generate_json(
        'Bạn là trợ lý marketing cho trung tâm gia sư. Luôn trả JSON gồm caption, hashtags, title_suggestions.',
        f'Tạo bài đăng Facebook/Zalo bằng tiếng Việt, tone={tone}, dữ liệu: {payload}',
        fallback,
    )


def parse_cv_text(text: str, tutor_hint: dict | None = None) -> dict:
    tutor_hint = tutor_hint or {}
    fallback = {
        'full_name': tutor_hint.get('full_name'),
        'university': tutor_hint.get('university'),
        'major': tutor_hint.get('major'),
        'subjects': tutor_hint.get('subjects', []),
        'areas': tutor_hint.get('areas', []),
        'experience_years': tutor_hint.get('experience_years', 0),
        'strengths': ['Có thông tin hồ sơ cơ bản', 'Cần bổ sung CV chi tiết để AI đánh giá chính xác hơn'],
        'profile_score': tutor_hint.get('profile_score', 80),
        'summary': 'Chưa có OPENAI_API_KEY hoặc CV chưa đủ dữ liệu, hệ thống dùng phân tích fallback.',
    }

    if not text.strip():
        return fallback

    return ai_provider.generate_json(
        'Bạn là hệ thống phân tích CV gia sư. Luôn trả JSON với các key: full_name, university, major, subjects, areas, experience_years, strengths, profile_score, summary.',
        f'Phân tích CV sau và trả JSON tiếng Việt. CV: {text[:12000]}',
        fallback,
    )


def chatbot_reply(message: str, customer_type: str = 'parent') -> dict:
    fallback = {
        'reply': 'Em đã tiếp nhận thông tin. Anh/chị cho em xin thêm môn học, lớp, khu vực, lịch học mong muốn và mức học phí dự kiến để trung tâm hỗ trợ tìm gia sư phù hợp ạ.',
        'intent': 'collect_lead_information',
        'extracted_data': {},
    }
    return ai_provider.generate_json(
        'Bạn là chatbot tư vấn của trung tâm gia sư. Luôn trả JSON gồm reply, intent, extracted_data.',
        f'Loại khách: {customer_type}. Tin nhắn: {message}',
        fallback,
    )
