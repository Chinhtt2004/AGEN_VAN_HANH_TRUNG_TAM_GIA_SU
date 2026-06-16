# Hệ thống quản lý trung tâm gia sư AI

Repo đã được chuẩn hóa theo hướng sản phẩm thật:

- `frontend/`: React + Vite + TypeScript + Tailwind cho Admin Dashboard.
- `backend/`: FastAPI + SQLAlchemy + PostgreSQL API.
- `docs/`: báo cáo đề tài.
- `docker-compose.yml`: chạy frontend, backend và PostgreSQL.
- `.env`: file môi trường dùng chung toàn bộ repo.

## Tài khoản mặc định

```txt
Email: admin@example.com
Password: admin123
```

## Cấu hình `.env` ở root

Repo dùng **một file `.env` ở thư mục root** cho Postgres, backend và frontend.

```bash
cp .env.example .env
```

Trên Windows PowerShell:

```powershell
copy .env.example .env
```

Muốn dùng AI thật, mở file `.env` ở root và điền:

```env
GEMINI_API_KEY=AIza...
GEMINI_MODEL=gemini-2.5-flash
```

Không cần tạo `backend/.env` hoặc `frontend/.env` nữa.

## Chạy bằng Docker Compose

```bash
docker compose up -d --build
```

Sau khi chạy:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Swagger: http://localhost:8000/docs
- PostgreSQL: localhost:5432

Nếu vừa sửa `.env`, cần restart container:

```bash
docker compose down
docker compose up -d --build
```

Kiểm tra backend đã nhận Gemini key chưa:

```bash
docker compose exec backend python -c "import os; print(bool(os.getenv('GEMINI_API_KEY')), os.getenv('GEMINI_MODEL'))"
```

Hoặc mở:

```txt
http://localhost:8000/health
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

## Seed dữ liệu demo 1 năm

Sau khi chạy Docker Compose:

```bash
docker compose exec backend python -m app.seed_demo_year --reset
```

Tùy chỉnh số lượng:

```bash
docker compose exec backend python -m app.seed_demo_year --reset --students 250 --tutors 120 --classes 300 --ai-logs 600
```

## Chạy riêng frontend

Frontend local vẫn đọc `VITE_API_URL` từ root `.env` nếu chạy từ root bằng Docker. Nếu chạy thủ công trong thư mục frontend, export biến môi trường hoặc dùng mặc định `http://localhost:8000/api`.

```bash
cd frontend
npm install
npm run dev
```

## Chạy riêng backend

Backend ưu tiên đọc biến môi trường hệ thống, sau đó đọc `../.env` hoặc `.env` nếu chạy local.

```bash
cd backend
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload
```

Cần PostgreSQL đang chạy và `DATABASE_URL` đúng.

## Port fix note

Frontend được ép chạy container port 5173 qua `frontend/package.json`, `frontend/vite.config.ts`, và `frontend/Dockerfile`. Docker Compose maps `5173:5173`. Nếu Docker vẫn log port 3000, rebuild không cache:

```bash
docker compose down -v
docker compose build --no-cache frontend
docker compose up -d
```
