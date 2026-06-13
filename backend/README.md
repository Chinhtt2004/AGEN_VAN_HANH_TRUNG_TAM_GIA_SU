# Backend - AI Tutor Center API

FastAPI API cho hệ thống quản lý trung tâm gia sư.

## Chạy local

```bash
cp .env.example .env
pip install -r requirements.txt
python -m app.seed
uvicorn app.main:app --reload
```

Swagger: `http://localhost:8000/docs`.

## AI

Nếu không cấu hình `OPENAI_API_KEY`, API AI vẫn trả fallback để demo không lỗi. Khi cấu hình key, backend sẽ gọi OpenAI cho marketing, chatbot và phân tích CV.
