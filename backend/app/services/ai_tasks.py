import re

from app.services.ai_provider import ai_provider


def _as_text(value, default: str = '') -> str:
    if value is None:
        return default
    if isinstance(value, list):
        return ' '.join(str(item).strip() for item in value if str(item).strip()) or default
    return str(value).strip() or default


def _as_string_list(value, default: list[str]) -> list[str]:
    if value is None:
        return default
    if isinstance(value, list):
        cleaned = [str(item).strip() for item in value if str(item).strip()]
        return cleaned or default
    if isinstance(value, str):
        # Gemini sometimes returns fields that should be arrays as a single string:
        # "Toán, Lý" or bullet/newline text. Normalize before FastAPI validates response_model.
        raw = re.split(r'[\n;,]+', value)
        cleaned = [item.strip(' -•\t') for item in raw if item.strip(' -•\t')]
        return cleaned or default
    return default


def _as_int(value, default: int = 0, min_value: int | None = None, max_value: int | None = None) -> int:
    try:
        if isinstance(value, str):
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


def _normalize_cv_analysis_output(data: dict, fallback: dict) -> dict:
    """Make LLM CV output safe for CVAnalysisOut response_model.

    Gemini may return subjects/areas/strengths as strings while the API schema
    expects lists. This function prevents ResponseValidationError 500 responses.
    """
    if not isinstance(data, dict):
        data = {}

    return {
        'full_name': _as_text(data.get('full_name') or data.get('fullName'), fallback.get('full_name')),
        'university': _as_text(data.get('university'), fallback.get('university')),
        'major': _as_text(data.get('major'), fallback.get('major')),
        'subjects': _as_string_list(data.get('subjects') or data.get('subject'), fallback.get('subjects', [])),
        'areas': _as_string_list(data.get('areas') or data.get('area') or data.get('locations'), fallback.get('areas', [])),
        'experience_years': _as_int(data.get('experience_years') or data.get('experienceYears'), fallback.get('experience_years', 0), 0, 60),
        'strengths': _as_string_list(data.get('strengths') or data.get('strong_points') or data.get('advantages'), fallback.get('strengths', [])),
        'profile_score': _as_int(data.get('profile_score') or data.get('profileScore') or data.get('score'), fallback.get('profile_score', 80), 0, 100),
        'summary': _as_text(data.get('summary') or data.get('overview') or data.get('description'), fallback.get('summary', '')),
    }


def _normalize_marketing_output(data: dict, fallback: dict) -> dict:
    """Make Gemini/OpenAI-like output safe for FastAPI response_model and FE.

    LLMs often return hashtags as a list or use keys like titles/titleSuggestions.
    Without normalization, FastAPI response validation can return 500 and the FE shows a generic error.
    """
    if not isinstance(data, dict):
        data = {}

    caption = _as_text(data.get('caption') or data.get('content') or data.get('post') or data.get('message'), fallback['caption'])

    hashtags_value = data.get('hashtags') or data.get('hash_tags') or data.get('hashtag')
    hashtags = _as_text(hashtags_value, fallback['hashtags'])

    titles_value = (
        data.get('title_suggestions')
        or data.get('titleSuggestions')
        or data.get('titles')
        or data.get('suggested_titles')
        or data.get('title')
    )
    title_suggestions = _as_string_list(titles_value, fallback['title_suggestions'])

    return {
        'caption': caption,
        'hashtags': hashtags,
        'title_suggestions': title_suggestions,
    }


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

    data = ai_provider.generate_json(
        (
            'Bạn là trợ lý marketing cho trung tâm gia sư. '
            'Luôn trả JSON object gồm đúng 3 key: caption, hashtags, title_suggestions. '
            'caption là chuỗi, hashtags là một chuỗi hashtag cách nhau bằng dấu cách, '
            'title_suggestions là mảng chuỗi.'
        ),
        f'Tạo bài đăng Facebook/Zalo bằng tiếng Việt, tone={tone}, dữ liệu: {payload}',
        fallback,
    )
    return _normalize_marketing_output(data, fallback)


def _profile_text_from_hint(tutor_hint: dict) -> str:
    subjects = ', '.join(tutor_hint.get('subjects') or []) or 'chưa rõ'
    areas = ', '.join(tutor_hint.get('areas') or []) or 'chưa rõ'
    return f"""
Hồ sơ gia sư hiện có trong hệ thống:
- Họ tên: {tutor_hint.get('full_name') or 'chưa rõ'}
- Trường: {tutor_hint.get('university') or 'chưa rõ'}
- Chuyên ngành: {tutor_hint.get('major') or 'chưa rõ'}
- Môn dạy: {subjects}
- Khu vực: {areas}
- Kinh nghiệm: {tutor_hint.get('experience_years') or 0} năm
- Điểm hồ sơ hiện tại: {tutor_hint.get('profile_score') or 80}
""".strip()


def parse_cv_text(text: str, tutor_hint: dict | None = None) -> dict:
    tutor_hint = tutor_hint or {}
    cv_text = (text or '').strip()
    has_cv_text = bool(cv_text)
    profile_text = _profile_text_from_hint(tutor_hint)
    analysis_input = cv_text if has_cv_text else profile_text

    if not ai_provider.enabled:
        fallback_summary = 'Backend đã chạy nhưng chưa nhận được GEMINI_API_KEY, hệ thống dùng phân tích fallback từ hồ sơ hiện có.'
    elif not has_cv_text:
        fallback_summary = 'Không đọc được nội dung CV hoặc chưa upload CV dạng text/PDF/DOCX, hệ thống dùng thông tin hồ sơ hiện có để phân tích fallback.'
    else:
        fallback_summary = 'Gemini API lỗi hoặc trả JSON không hợp lệ, hệ thống dùng phân tích fallback. Kiểm tra log backend để xem lỗi chi tiết.'

    fallback = {
        'full_name': tutor_hint.get('full_name'),
        'university': tutor_hint.get('university'),
        'major': tutor_hint.get('major'),
        'subjects': tutor_hint.get('subjects', []),
        'areas': tutor_hint.get('areas', []),
        'experience_years': tutor_hint.get('experience_years', 0),
        'strengths': ['Có thông tin hồ sơ cơ bản', 'Cần bổ sung CV chi tiết để AI đánh giá chính xác hơn'],
        'profile_score': tutor_hint.get('profile_score', 80),
        'summary': fallback_summary,
    }

    data = ai_provider.generate_json(
        (
            'Bạn là hệ thống phân tích CV gia sư cho trung tâm gia sư. '
            'Luôn trả JSON tiếng Việt, không markdown, với các key chính xác: '
            'full_name, university, major, subjects, areas, experience_years, strengths, profile_score, summary. '
            'subjects, areas, strengths bắt buộc là mảng chuỗi. '
            'profile_score là số nguyên từ 0 đến 100.'
        ),
        f'Phân tích dữ liệu gia sư sau và trả JSON. Dữ liệu: {analysis_input[:12000]}',
        fallback,
    )
    return _normalize_cv_analysis_output(data, fallback)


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
