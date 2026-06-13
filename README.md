# Parent Advisor Agent - Hệ Thống Tư Vấn Gia Sư Tự Động

## 📋 Giới Thiệu

Hệ thống **Parent Advisor Agent** là một giải pháp AI-powered để tự động hóa quá trình tư vấn phụ huynh cho trung tâm gia sư. Chatbot thông minh sẽ:

- ✅ Tương tác lịch sự với phụ huynh
- 📚 Thu thập thông tin lớp học (môn học, lớp, khu vực, v.v.)
- 💾 Lưu dữ liệu vào database PostgreSQL
- 🎓 Tạo yêu cầu tìm gia sư tự động
- 🤖 Sử dụng Ollama + Qwen3 cho trí tuệ nhân tạo

## 🏗️ Kiến Trúc Hệ Thống

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend                        │
│         (Giao diện chat tương tác với người dùng)       │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP/REST API
┌──────────────────────▼──────────────────────────────────┐
│                Spring Boot Backend                       │
│  ┌─────────────────────────────────────────────────────┐│
│  │         Parent Advisor Agent (AI Logic)              ││
│  │  - Xử lý lời từ người dùng                          ││
│  │  - Trích xuất thông tin                             ││
│  │  - Xác thực dữ liệu                                 ││
│  └─────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────┐│
│  │         Ollama Service (AI Integration)              ││
│  │  - Kết nối Ollama API                               ││
│  │  - Gọi Qwen3 model                                  ││
│  └─────────────────────────────────────────────────────┘│
└──────────────────────┬──────────────────────────────────┘
         ┌────────────┴───────────┬──────────────┐
         │                        │              │
    ┌────▼────┐            ┌─────▼───┐    ┌────▼─────┐
    │PostgreSQL│            │ Ollama  │    │  Qwen3   │
    │ Database │            │ API     │    │  Model   │
    └──────────┘            └─────────┘    └──────────┘
```

## 📋 Thông Tin Bắt Buộc Thu Thập

Hệ thống sẽ thu thập những thông tin sau từ phụ huynh:

### Thông Tin Phụ Huynh
1. **Tên phụ huynh** - Họ tên đầy đủ
2. **Email** - Để liên lạc
3. **Điện thoại** - Số điện thoại liên lạc

### Thông Tin Học Sinh
4. **Tên học sinh** - Họ tên học sinh
5. **Lớp học** - Lớp hiện tại (VD: Lớp 6, Lớp 10)

### Thông Tin Lớp Học (REQUIRED)
6. **Môn học** - Toán, Anh, Lý, Hóa, v.v.
7. **Khu vực** - Nơi ở của phụ huynh (Quận, Huyện)
8. **Hình thức học** - Online, Offline, Hybrid
9. **Số buổi/tuần** - Bao nhiêu buổi mỗi tuần
10. **Thời gian học** - Khung giờ và ngày trong tuần
11. **Ngân sách/buổi** - Dự kiến chi phí (VNĐ)

## 🚀 Cài Đặt & Chạy Ứng Dụng

### Yêu Cầu Hệ Thống
- Docker & Docker Compose
- Git
- Port 3000 (Frontend), 8080 (Backend), 5432 (PostgreSQL), 11434 (Ollama) phải trống

### Phương Pháp 1: Sử Dụng Docker Compose (Khuyến Nghị)

```bash
# 1. Clone dự án
cd HETHONGTHONTINQUANLY

# 2. Khởi động tất cả services
docker-compose -f docker/docker-compose.yml up -d

# 3. Chờ services khởi động (khoảng 30-60 giây)

# 4. Truy cập ứng dụng
# Frontend: http://localhost:3000
# Backend API: http://localhost:8080/api
# Ollama: http://localhost:11434

# 5. Tải model Qwen3 (lần đầu chạy)
docker exec tutoring_advisor_ollama ollama pull qwen3

# 6. Kiểm tra logs
docker-compose -f docker/docker-compose.yml logs -f

# 7. Dừng ứng dụng
docker-compose -f docker/docker-compose.yml down
```

### Phương Pháp 2: Chạy Local (Dev)

#### Backend:
```bash
cd backend

# 1. Chuẩn bị PostgreSQL
# Cài đặt PostgreSQL, tạo database:
createdb tutoring_advisor
psql tutoring_advisor < ../database/schema.sql

# 2. Chuẩn bị Ollama
# - Cài Ollama từ ollama.ai
# - Chạy: ollama serve
# - Tải model: ollama pull qwen3

# 3. Chạy Backend
mvn spring-boot:run
# Backend chạy tại http://localhost:8080
```

#### Frontend:
```bash
cd frontend

# 1. Cài dependencies
npm install

# 2. Chạy dev server
npm run dev

# Frontend chạy tại http://localhost:3000
```

## 📊 API Endpoints

### Chat Endpoints
- **POST** `/api/chat/start` - Bắt đầu phiên chat mới
- **POST** `/api/chat/message` - Gửi tin nhắn & nhận phản hồi AI
- **POST** `/api/chat/{sessionId}/confirm` - Xác nhận yêu cầu
- **GET** `/api/chat/{sessionId}/history` - Lấy lịch sử chat
- **GET** `/api/chat/{sessionId}/state` - Lấy trạng thái hiện tại

### Class Request Endpoints
- **GET** `/api/requests/{id}` - Lấy chi tiết yêu cầu
- **GET** `/api/requests/confirmed` - Lấy tất cả yêu cầu đã xác nhận
- **GET** `/api/requests/status/{status}` - Lọc theo trạng thái
- **GET** `/api/requests/region/{region}` - Lọc theo khu vực
- **GET** `/api/requests/subject/{subject}` - Lọc theo môn học
- **PUT** `/api/requests/{id}/status` - Cập nhật trạng thái
- **POST** `/api/requests/{id}/assign-tutor` - Gán gia sư

## 🗄️ Cơ Sở Dữ Liệu

### Bảng `class_requests`
Lưu thông tin yêu cầu lớp học:
- `id` - ID yêu cầu
- `parent_name`, `parent_email`, `parent_phone` - Thông tin phụ huynh
- `subject`, `class_level`, `region` - Thông tin lớp học
- `learning_format`, `sessions_per_week`, `study_time` - Chi tiết học
- `budget_per_session` - Ngân sách
- `status` - Trạng thái (IN_PROGRESS, PENDING_CONFIRMATION, CONFIRMED, etc.)
- `created_at`, `updated_at`, `confirmed_at` - Timestamps

### Bảng `chat_conversations`
Theo dõi phiên chat:
- `session_id` - ID phiên chat
- `class_request_id` - Liên kết đến class_requests
- `status` - Trạng thái phiên (ACTIVE, COMPLETED)

### Bảng `chat_messages`
Lưu lịch sử tin nhắn:
- `conversation_id` - ID cuộc hội thoại
- `role` - user hoặc assistant
- `content` - Nội dung tin nhắn
- `timestamp` - Thời gian

## 🤖 AI Agent Logic

### Workflow của Chatbot

1. **Khởi Động Phiên**: Tạo ClassRequest mới, bắt đầu cuộc hội thoại
2. **Thu Thập Thông Tin**:
   - Hỏi phụ huynh từng trường một
   - Trích xuất thông tin từ câu trả lời
   - Xác thực dữ liệu (email, SĐT, v.v.)
3. **Kiểm Tra Dữ Liệu**: Khi đủ thông tin bắt buộc
4. **Hiển Thị Xác Nhận**: Tóm tắt tất cả thông tin
5. **Xác Nhận Phụ Huynh**: Chờ phụ huynh xác nhận
6. **Tạo Yêu Cầu**: Chuyển trạng thái sang CONFIRMED, sẵn sàng tìm gia sư

### Trích Xuất Thông Tin Thông Minh

Agent sử dụng regex & NLP để trích xuất:
- **Email**: Regex pattern cho email hợp lệ
- **SĐT**: Pattern cho số điện thoại Việt Nam
- **Lớp**: Tìm kiếm "lớp X" trong text
- **Môn học**: So khớp với danh sách môn học
- **Số buổi**: Trích xuất con số đầu tiên
- **Hình thức**: Tìm "online", "offline", hoặc "hybrid"

## 🔧 Tùy Chỉnh

### Thay Đổi Model AI
File: `backend/src/main/resources/application.properties`
```properties
ai.ollama.model=qwen3  # Hoặc llama2, mistral, v.v.
```

### Thay Đổi Port
```properties
server.port=8080  # Backend
# Frontend: vite.config.js
```

### Thêm Câu Hỏi Tùy Chỉnh
File: `backend/src/main/java/.../ai/ParentAdvisorAgent.java`
Method: `generateQuestionForField()`

## 📈 Monitoring & Logs

```bash
# Xem logs backend
docker logs tutoring_advisor_backend -f

# Xem logs database
docker logs tutoring_advisor_db -f

# Xem logs Ollama
docker logs tutoring_advisor_ollama -f

# Truy cập database
docker exec -it tutoring_advisor_db psql -U postgres -d tutoring_advisor
```

## 🐛 Troubleshooting

### Ollama không kết nối
```bash
# Kiểm tra Ollama service
curl http://localhost:11434/api/tags

# Tải model nếu chưa có
docker exec tutoring_advisor_ollama ollama pull qwen3
```

### Database connection failed
```bash
# Kiểm tra PostgreSQL đã start
docker ps | grep postgres

# Kiểm tra logs
docker logs tutoring_advisor_db
```

### Port đã được sử dụng
```bash
# Thay đổi port trong docker-compose.yml
# hoặc giết process đang chiếm port
lsof -i :3000  # Tìm process trên port 3000
kill -9 <PID>  # Giết process
```

## 📝 Lưu Ý Quan Trọng

1. **Qwen3 Model**: Model lớn (~7B parameters), cần RAM đủ
2. **Lần Đầu**: Tải model sẽ mất 5-15 phút
3. **Timeout**: API call Ollama có timeout 30 giây
4. **Validation**: Email, SĐT được xác thực trước khi lưu
5. **Session**: Mỗi phiên chat độc lập, có session_id riêng

## 🎯 Các Cải Tiến Tương Lai

- [ ] Thêm WebSocket để chat real-time
- [ ] Tích hợp SMS/Email notifications
- [ ] Dashboard admin để quản lý requests
- [ ] Tutor matching algorithm
- [ ] Payment integration
- [ ] Multi-language support

## 📞 Hỗ Trợ

Để báo cáo bug hoặc yêu cầu tính năng, vui lòng tạo issue trong repository.

## 📄 License

MIT License - Tự do sử dụng cho mục đích cá nhân và thương mại.

---

**Phiên bản**: 1.0.0  
**Ngày cập nhật**: 2024
