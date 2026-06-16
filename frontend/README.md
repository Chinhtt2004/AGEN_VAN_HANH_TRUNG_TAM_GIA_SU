# Frontend - AI Tutor Center Admin

React + Vite admin dashboard. Frontend không còn dùng mock data; toàn bộ service gọi backend FastAPI qua `VITE_API_URL`.

## Env

Khi chạy Docker Compose, frontend đọc `VITE_API_URL` từ file `.env` ở **root repo**.

```env
VITE_API_URL=http://localhost:8000/api
```

Không cần tạo `frontend/.env`.

## Chạy local

```bash
npm install
npm run dev
```

Nếu không có biến môi trường, frontend dùng mặc định: `http://localhost:8000/api`.

## Build

```bash
npm run build
```
