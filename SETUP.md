# Project Setup Guide - Parent Advisor Agent

## 📁 Cấu Trúc Dự Án

```
HETHONGTHONTINQUANLY/
├── backend/                          # Spring Boot Backend
│   ├── src/
│   │   └── main/
│   │       ├── java/com/tutoring/advisor/
│   │       │   ├── controller/        # REST Controllers
│   │       │   ├── service/          # Business Logic
│   │       │   ├── repository/       # Database Access
│   │       │   ├── model/            # JPA Entities
│   │       │   ├── ai/               # AI Agent Logic
│   │       │   ├── dto/              # Data Transfer Objects
│   │       │   ├── util/             # Utility Classes
│   │       │   ├── config/           # Configuration
│   │       │   └── ParentAdvisorAgentApplication.java
│   │       └── resources/
│   │           └── application.properties
│   ├── pom.xml
│   └── Dockerfile
│
├── frontend/                         # React Frontend
│   ├── src/
│   │   ├── components/              # React Components
│   │   │   └── ChatWindow.jsx       # Main Chat Component
│   │   ├── services/                # API Services
│   │   │   └── api.js              # Axios Client
│   │   ├── styles/                  # CSS Styles
│   │   ├── utils/                   # Utilities
│   │   │   └── store.js            # Zustand Store
│   │   ├── pages/                   # Page Components
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile
│   └── .gitignore
│
├── database/                        # Database Scripts
│   └── schema.sql                  # PostgreSQL Schema
│
├── docker/
│   └── docker-compose.yml          # Docker Orchestration
│
├── docs/                           # Documentation
│   ├── DEPLOYMENT.md              # Deployment Guide
│   ├── API_REFERENCE.md           # API Documentation
│   └── ARCHITECTURE.md            # System Architecture
│
├── .gitignore
├── README.md
└── SETUP.md                        # This File
```

## 🎯 Các Bước Setup

### 1️⃣ **Prerequisites (Yêu Cầu Sơ Bộ)**

Cài đặt các công cụ cần thiết:

```bash
# Windows (PowerShell hoặc CMD)
# Cài Git
choco install git
# hoặc download từ https://git-scm.com/

# Cài Docker Desktop
choco install docker-desktop
# hoặc download từ https://www.docker.com/products/docker-desktop

# Cài Java 17
choco install openjdk17
# hoặc download từ https://adoptium.net/

# Cài Maven (cho phát triển local)
choco install maven
```

### 2️⃣ **Clone Repository**

```bash
git clone <repository-url> HETHONGTHONTINQUANLY
cd HETHONGTHONTINQUANLY
```

### 3️⃣ **Tùy Chọn A: Docker Setup (Khuyến Nghị cho Production)**

```bash
# Chuyển đến thư mục docker
cd docker

# Build và chạy tất cả services
docker-compose up -d --build

# Chờ services khởi động (30-60 giây)
docker-compose ps

# Xem logs
docker-compose logs -f

# Tải Qwen3 model (nếu chưa có)
docker exec tutoring_advisor_ollama ollama pull qwen3

# Truy cập ứng dụng
# Frontend: http://localhost:3000
# Backend API: http://localhost:8080/api
# Ollama API: http://localhost:11434
```

### 3️⃣ **Tùy Chọn B: Local Development Setup**

#### Backend Setup:

```bash
cd backend

# 1. Kiểm tra Java & Maven
java -version
mvn -version

# 2. Đảm bảo PostgreSQL đang chạy
# - Cài PostgreSQL từ https://www.postgresql.org/
# - hoặc chạy container
docker run --name tutoring_db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=tutoring_advisor -p 5432:5432 -d postgres:15

# 3. Tạo tables từ schema
psql -U postgres -d tutoring_advisor -f ../database/schema.sql

# 4. Cập nhật database credentials nếu cần
# File: src/main/resources/application.properties
# spring.datasource.url=jdbc:postgresql://localhost:5432/tutoring_advisor
# spring.datasource.password=your_password

# 5. Chạy backend
mvn clean install
mvn spring-boot:run

# Backend chạy tại http://localhost:8080
# Swagger UI: http://localhost:8080/api/swagger-ui.html
```

#### Frontend Setup:

```bash
cd frontend

# 1. Cài Node.js
# Download từ https://nodejs.org/ (LTS version)
node -v
npm -v

# 2. Cài dependencies
npm install

# 3. Cấu hình API endpoint (tùy chọn)
# File: vite.config.js
# const API_URL = 'http://localhost:8080/api'

# 4. Chạy development server
npm run dev

# Frontend chạy tại http://localhost:3000
# Hot reload được bật, chỉnh sửa file tự động cập nhật
```

#### Ollama Setup:

```bash
# 1. Download Ollama từ https://ollama.ai
# hoặc trên Linux:
curl https://ollama.ai/install.sh | sh

# 2. Chạy Ollama service
ollama serve

# 3. Tải Qwen3 model (terminal mới)
ollama pull qwen3

# 4. Test API
curl http://localhost:11434/api/tags

# Ollama chạy tại http://localhost:11434
```

### 4️⃣ **Xác Minh Installation**

```bash
# Kiểm tra tất cả services đang chạy
# Option A: Docker
docker-compose ps

# Option B: Local
# - Backend: curl http://localhost:8080/api/requests/health
# - Frontend: http://localhost:3000
# - Ollama: curl http://localhost:11434/api/tags

# Kiểm tra database
psql -U postgres -d tutoring_advisor -c "SELECT COUNT(*) FROM class_requests;"

# Kiểm tra logs để tìm lỗi
tail -f backend/logs/app.log  # Backend logs
```

## 🔐 Environment Variables

### Backend (application.properties)

```properties
# Server
server.port=8080
server.servlet.context-path=/api

# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/tutoring_advisor
spring.datasource.username=postgres
spring.datasource.password=postgres

# AI
ai.ollama.url=http://localhost:11434
ai.ollama.model=qwen3
ai.ollama.timeout=30000

# Logging
logging.level.root=INFO
logging.level.com.tutoring.advisor=DEBUG
```

### Frontend (.env hoặc vite.config.js)

```javascript
// API endpoint
REACT_APP_API_URL=http://localhost:8080/api
```

## 🐛 Common Issues & Solutions

| Vấn Đề | Giải Pháp |
|--------|----------|
| Port 3000 đã được sử dụng | Thay port trong vite.config.js hoặc `npm run dev -- --port 3001` |
| PostgreSQL không kết nối | Kiểm tra service chạy, credentials, và host name |
| Ollama model không tải | Chạy `ollama pull qwen3` hoặc tăng timeout |
| CORS error | Kiểm tra CorsConfig.java, phải cho phép origin của frontend |
| 404 on API endpoints | Kiểm tra base URL `/api`, context path configuration |
| Out of memory Ollama | Giảm model size hoặc tăng RAM hệ thống |

## 📦 Technologies Used

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | React | 18.2.0 |
| State Management | Zustand | 4.4.0 |
| HTTP Client | Axios | 1.6.0 |
| Build Tool | Vite | 5.0.0 |
| Backend | Spring Boot | 3.2.0 |
| Database | PostgreSQL | 15 |
| ORM | JPA/Hibernate | 6.x |
| AI/LLM | Ollama | Latest |
| Model | Qwen3 | Latest |
| Container | Docker | Latest |

## 🚀 Deployment Checklist

- [ ] Database backup tạo
- [ ] Environment variables cấu hình
- [ ] CORS settings review
- [ ] Security headers thêm
- [ ] Logging configuration
- [ ] Performance tuning
- [ ] SSL/TLS setup (production)
- [ ] Database migration test
- [ ] Load testing
- [ ] Monitoring setup

## 📚 Useful Commands

```bash
# Docker commands
docker-compose up -d
docker-compose down
docker-compose logs -f service_name
docker-compose exec service_name bash

# Database
psql -U postgres -d tutoring_advisor
\dt  # List tables
\q   # Quit

# Frontend dev
npm run dev
npm run build
npm run preview

# Backend
mvn clean install
mvn spring-boot:run
mvn test

# Git
git clone <url>
git checkout -b feature/new-feature
git commit -m "Add new feature"
git push origin feature/new-feature
```

---

Sau hoàn thành các bước trên, ứng dụng sẽ sẵn sàng sử dụng! 🎉
