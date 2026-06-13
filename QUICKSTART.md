# Quick Start Guide - 5 Phút

## 🚀 Bắt Đầu Nhanh Nhất

### Yêu Cầu Tối Thiểu
- Docker & Docker Compose
- Git (để clone nếu cần)

### Bước 1: Chạy Project (Docker)

```bash
cd HETHONGTHONTINQUANLY/docker
docker-compose up -d --build
```

Chờ 30-60 giây cho services khởi động.

### Bước 2: Tải AI Model

```bash
docker exec tutoring_advisor_ollama ollama pull qwen3
```

Lần đầu sẽ mất 5-10 phút tùy vào internet speed.

### Bước 3: Truy Cập Ứng Dụng

```
🌐 Frontend: http://localhost:3000
🔌 Backend API: http://localhost:8080/api
🤖 Ollama API: http://localhost:11434
```

### Bước 4: Test Ứng Dụng

1. Mở http://localhost:3000 trong browser
2. Nhấn "Bắt đầu" hoặc trang sẽ tự bắt đầu
3. Trò chuyện với AI advisor
4. Điền đầy đủ 7 trường bắt buộc
5. Xác nhận thông tin

### Bước 5: Kiểm Tra Database

```bash
# Truy cập PostgreSQL
docker exec -it tutoring_advisor_db psql -U postgres -d tutoring_advisor

# Xem yêu cầu
SELECT * FROM class_requests;
SELECT * FROM chat_conversations;
SELECT * FROM chat_messages;

# Thoát
\q
```

## 🛑 Dừng Ứng Dụng

```bash
cd docker
docker-compose down
```

## 🔧 Development Mode (Local)

Nếu muốn code, chạy services riêng lẻ:

### Terminal 1: Database
```bash
docker run --name tutoring_db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=tutoring_advisor -p 5432:5432 postgres:15
```

### Terminal 2: Ollama
```bash
ollama serve
# Terminal khác: ollama pull qwen3
```

### Terminal 3: Backend
```bash
cd backend
mvn spring-boot:run
# http://localhost:8080
```

### Terminal 4: Frontend
```bash
cd frontend
npm install
npm run dev
# http://localhost:3000
```

## 📝 Điền Thông Tin Example

Khi chat với bot, điền như sau:

```
Bot: Tên phụ huynh?
You: Nguyễn Văn A

Bot: Email?
You: nguyenva@email.com

Bot: SĐT?
You: 0901234567

Bot: Tên học sinh?
You: Nguyễn Văn B

Bot: Môn học?
You: Toán

Bot: Lớp?
You: Lớp 6

Bot: Khu vực?
You: Quận 1

Bot: Hình thức?
You: Online

Bot: Buổi/tuần?
You: 2

Bot: Thời gian?
You: Thứ 2, 4, 6 từ 18h-19h

Bot: Ngân sách?
You: 200000
```

## 🆘 Troubleshooting

| Lỗi | Giải Pháp |
|-----|----------|
| Port đã được sử dụng | `lsof -i :3000` rồi `kill -9 <PID>` |
| Ollama slow | Chạy trên GPU hoặc tăng RAM |
| Database connection | Kiểm tra PostgreSQL chạy, password |
| Blank frontend | Chạy `npm install` trong frontend folder |

## 📚 Tài Liệu Chi Tiết

- [Setup Guide](../SETUP.md) - Hướng dẫn setup chi tiết
- [API Reference](./docs/API_REFERENCE.md) - Danh sách endpoints
- [Architecture](./docs/ARCHITECTURE.md) - Kiến trúc hệ thống
- [Deployment](./docs/DEPLOYMENT.md) - Hướng dẫn deploy production

## 💡 Tips

1. **Dữ liệu test**: Sử dụng test data ở phần "Điền Thông Tin Example"
2. **Logs**: `docker-compose logs -f <service_name>` để xem logs
3. **Database**: Có thể query trực tiếp PostgreSQL
4. **API Testing**: Dùng Postman hoặc curl để test API endpoints
5. **Hot Reload**: Frontend tự cập nhật khi code thay đổi (dev mode)

---

Hành động:
- [x] Clone repo
- [x] Chạy Docker
- [x] Test ứng dụng
- [x] Kiểm tra database
- [x] Chúc mừng! 🎉
