# Backend - AI Tutor Center API

FastAPI API cho hệ thống quản lý trung tâm gia sư.

## Env

Backend dùng file `.env` ở **root repo** khi chạy bằng Docker Compose. Không cần tạo `backend/.env`.

Các biến chính:

```env
DATABASE_URL=postgresql+psycopg2://postgres:postgres@postgres:5432/tutor_center
GEMINI_API_KEY=AIza...
GEMINI_MODEL=gemini-2.5-flash
```

## Chạy local

Nếu chạy từ thư mục `backend`, backend sẽ cố đọc `../.env`.

```bash
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload
```

Swagger: `http://localhost:8000/docs`.

## AI

Nếu không cấu hình `GEMINI_API_KEY`, API AI vẫn trả fallback để demo không lỗi. Khi cấu hình key, backend sẽ gọi Gemini cho marketing, chatbot và phân tích CV.

Kiểm tra env trong container:

```bash
docker compose exec backend python -c "import os; print(bool(os.getenv('GEMINI_API_KEY')), os.getenv('GEMINI_MODEL'))"
```

## Seed dữ liệu demo 1 năm

Sau khi chạy Docker Compose, có thể tạo dữ liệu demo giống trung tâm đã hoạt động khoảng 1 năm:

```bash
docker compose exec backend python -m app.seed_demo_year --reset
```

Mặc định script tạo khoảng:

- 180 học viên/phụ huynh
- 85 gia sư
- 220 lớp học
- đơn đăng ký nhận lớp
- thanh toán trải đều 12 tháng
- AI logs cho marketing, chatbot, CV parsing, matching, cảnh báo lớp khó giao

Có thể chỉnh số lượng:

```bash
docker compose exec backend python -m app.seed_demo_year --reset --students 250 --tutors 120 --classes 300 --ai-logs 600
```

Tài khoản demo:

```text
admin@example.com / admin123
```
