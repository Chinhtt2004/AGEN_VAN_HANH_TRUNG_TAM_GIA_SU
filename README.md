# Hệ thống quản lý trung tâm gia sư AI

Repo đã được chuẩn hóa theo hướng sản phẩm thật:

- `frontend/`: React + Vite + TypeScript + Tailwind cho Admin Dashboard.
- `backend/`: FastAPI + SQLAlchemy + PostgreSQL API.
- `docs/`: báo cáo đề tài.
- `docker-compose.yml`: chạy frontend, backend và PostgreSQL.

## Tài khoản mặc định

```txt
Email: admin@example.com
Password: admin123
```

## Chạy bằng Docker Compose

```bash
docker compose up -d --build
```

Sau khi chạy:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Swagger: http://localhost:8000/docs
- PostgreSQL: localhost:5432

## Cấu hình AI

Backend mặc định vẫn chạy nếu chưa có `OPENAI_API_KEY`. Khi chưa cấu hình key, các endpoint AI sẽ trả fallback deterministic để hệ thống không lỗi.

Muốn dùng AI thật, tạo file `backend/.env` hoặc sửa biến môi trường:

```env
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

## Các module đã nối API thật

- Auth JWT
- Students CRUD
- Tutors CRUD
- Upload CV
- AI phân tích CV
- Classes CRUD
- AI/rule-based matching gia sư
- AI/rule-based cảnh báo lớp khó giao
- Applications duyệt/từ chối
- Payments + mark paid
- Dashboard API
- Reports API data
- AI Marketing
- Chatbot test endpoint

## Chạy riêng frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Chạy riêng backend

```bash
cd backend
cp .env.example .env
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload
```

Cần PostgreSQL đang chạy và `DATABASE_URL` đúng trong `.env`.


## Port fix note
Frontend is forced to run on container port 5173 via `frontend/package.json`, `frontend/vite.config.ts`, and `frontend/Dockerfile`. Docker Compose maps `5173:5173`. If Docker still logs port 3000, rebuild without cache: `docker compose down -v && docker compose build --no-cache frontend && docker compose up -d`.
