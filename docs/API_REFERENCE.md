# Parent Advisor Agent - API Reference

## 🔗 Base URL
```
http://localhost:8080/api
```

## 📝 Chat Endpoints

### 1. Start New Session
**POST** `/chat/start`

Bắt đầu một phiên chat mới với AI advisor.

**Request:**
```json
{}
```

**Response (200):**
```json
{
  "sessionId": "session_550e8400-e29b-41d4-a716-446655440000",
  "message": "👋 Xin chào! Tôi là trợ lý tư vấn gia sư..."
}
```

---

### 2. Send Chat Message
**POST** `/chat/message`

Gửi tin nhắn từ người dùng và nhận phản hồi từ AI.

**Request:**
```json
{
  "sessionId": "session_550e8400-e29b-41d4-a716-446655440000",
  "content": "Tên tôi là Nguyễn Văn A",
  "role": "user"
}
```

**Response (200):**
```json
{
  "sessionId": "session_550e8400-e29b-41d4-a716-446655440000",
  "message": "Cảm ơn Nguyễn Văn A! Bây giờ vui lòng cung cấp email...",
  "status": "IN_PROGRESS",
  "classRequest": null,
  "missingFields": {
    "fields": ["parentEmail", "parentPhone", "subject", ...],
    "total": 11,
    "collected": 1
  }
}
```

**Response Fields:**
- `sessionId` - ID phiên chat
- `message` - Phản hồi từ AI
- `status` - Trạng thái (IN_PROGRESS, PENDING_CONFIRMATION, CONFIRMED)
- `classRequest` - Dữ liệu lớp (nếu có)
- `missingFields` - Danh sách trường chưa điền

---

### 3. Confirm Class Request
**POST** `/chat/{sessionId}/confirm`

Xác nhận yêu cầu tìm gia sư sau khi phụ huynh review.

**Request:**
```
POST /chat/session_550e8400-e29b-41d4-a716-446655440000/confirm
```

**Response (200):**
```json
{
  "success": true,
  "classRequestId": 1,
  "message": "✅ Yêu cầu của bạn đã được xác nhận!...",
  "classRequest": {
    "id": 1,
    "parentName": "Nguyễn Văn A",
    "parentEmail": "nguyenva@email.com",
    "parentPhone": "0901234567",
    "subject": "Toán",
    "classLevel": "Lớp 6",
    "region": "Quận 1",
    "learningFormat": "ONLINE",
    "sessionsPerWeek": 2,
    "studyTime": "Thứ 2, 4, 6 từ 18h-19h",
    "budgetPerSession": 200000.0,
    "studentName": "Nguyễn Văn B",
    "status": "CONFIRMED"
  }
}
```

---

### 4. Get Conversation History
**GET** `/chat/{sessionId}/history`

Lấy lịch sử tất cả tin nhắn trong phiên.

**Request:**
```
GET /chat/session_550e8400-e29b-41d4-a716-446655440000/history
```

**Response (200):**
```json
[
  {
    "id": 1,
    "conversationId": 1,
    "role": "ASSISTANT",
    "content": "👋 Xin chào! Tôi là trợ lý tư vấn gia sư...",
    "timestamp": "2024-01-15T10:00:00"
  },
  {
    "id": 2,
    "conversationId": 1,
    "role": "USER",
    "content": "Tên tôi là Nguyễn Văn A",
    "timestamp": "2024-01-15T10:00:15"
  }
]
```

---

### 5. Get Session State
**GET** `/chat/{sessionId}/state`

Lấy trạng thái hiện tại của phiên chat.

**Request:**
```
GET /chat/session_550e8400-e29b-41d4-a716-446655440000/state
```

**Response (200):**
```json
{
  "classRequest": {
    "id": 1,
    "parentName": "Nguyễn Văn A",
    "parentEmail": "nguyenva@email.com",
    "parentPhone": "0901234567",
    "subject": "Toán",
    "classLevel": "Lớp 6",
    "region": "Quận 1",
    "learningFormat": "ONLINE",
    "sessionsPerWeek": 2,
    "studyTime": "Thứ 2, 4, 6 từ 18h-19h",
    "budgetPerSession": 200000.0,
    "status": "IN_PROGRESS"
  },
  "status": "IN_PROGRESS"
}
```

---

## 📚 Class Request Endpoints

### 1. Get Request by ID
**GET** `/requests/{id}`

```
GET /requests/1
```

**Response (200):**
```json
{
  "id": 1,
  "parentName": "Nguyễn Văn A",
  "parentEmail": "nguyenva@email.com",
  "parentPhone": "0901234567",
  "subject": "Toán",
  "classLevel": "Lớp 6",
  "region": "Quận 1",
  "learningFormat": "ONLINE",
  "sessionsPerWeek": 2,
  "studyTime": "Thứ 2, 4, 6 từ 18h-19h",
  "budgetPerSession": 200000.0,
  "status": "CONFIRMED",
  "createdAt": "2024-01-15T10:00:00",
  "confirmedAt": "2024-01-15T10:15:00"
}
```

---

### 2. Get Confirmed Requests
**GET** `/requests/confirmed`

Lấy tất cả yêu cầu đã xác nhận (sẵn sàng tìm gia sư).

```
GET /requests/confirmed
```

**Response (200):**
```json
[
  {
    "id": 1,
    "parentName": "Nguyễn Văn A",
    "subject": "Toán",
    "classLevel": "Lớp 6",
    "region": "Quận 1",
    "status": "CONFIRMED"
  },
  {
    "id": 2,
    "parentName": "Trần Thị B",
    "subject": "Tiếng Anh",
    "classLevel": "Lớp 10",
    "region": "Quận 3",
    "status": "CONFIRMED"
  }
]
```

---

### 3. Get Requests by Status
**GET** `/requests/status/{status}`

```
GET /requests/status/CONFIRMED
GET /requests/status/IN_PROGRESS
GET /requests/status/MATCHED
```

**Status Options:**
- `IN_PROGRESS` - Đang thu thập thông tin
- `PENDING_CONFIRMATION` - Chờ xác nhận
- `CONFIRMED` - Đã xác nhận
- `TUTORS_BEING_FOUND` - Đang tìm gia sư
- `MATCHED` - Đã tìm được gia sư
- `ACTIVE` - Đang học
- `COMPLETED` - Hoàn thành
- `CANCELLED` - Đã hủy

---

### 4. Get Requests by Region
**GET** `/requests/region/{region}`

```
GET /requests/region/Quận 1
GET /requests/region/Quận Thủ Đức
```

---

### 5. Get Requests by Subject
**GET** `/requests/subject/{subject}`

```
GET /requests/subject/Toán
GET /requests/subject/Tiếng Anh
```

---

### 6. Update Request Status
**PUT** `/requests/{id}/status`

```
PUT /requests/1/status
Content-Type: application/json

{
  "status": "TUTORS_BEING_FOUND"
}
```

**Response (200):**
```json
{
  "id": 1,
  "status": "TUTORS_BEING_FOUND",
  "updatedAt": "2024-01-15T10:20:00"
}
```

---

### 7. Assign Tutor
**POST** `/requests/{id}/assign-tutor`

Gán một gia sư cho yêu cầu.

```
POST /requests/1/assign-tutor
Content-Type: application/json

{
  "tutorId": 42
}
```

**Response (200):**
```json
{
  "success": true,
  "classRequest": {
    "id": 1,
    "assignedTutorId": 42,
    "status": "MATCHED",
    "tutorAssignedAt": "2024-01-15T10:25:00"
  },
  "message": "✅ Gia sư đã được gán thành công!"
}
```

---

## ❌ Error Responses

### 404 Not Found
```json
{
  "error": "ClassRequest not found: 999",
  "status": 404
}
```

### 400 Bad Request
```json
{
  "error": "Session not found: invalid_session",
  "status": 400
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "status": 500
}
```

---

## 📊 Data Models

### ClassRequestDTO
```typescript
{
  id: number;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  subject: string;           // Môn học
  classLevel: string;        // Lớp
  region: string;            // Khu vực
  learningFormat: string;    // ONLINE|OFFLINE|HYBRID
  sessionsPerWeek: number;   // Buổi/tuần
  studyTime: string;         // Thời gian học
  budgetPerSession: number;  // Ngân sách (VNĐ)
  studentName?: string;
  studentAge?: string;
  specificRequirements?: string;
  studyGoals?: string;
  status: string;            // IN_PROGRESS|PENDING_CONFIRMATION|CONFIRMED|...
  createdAt: string;         // ISO 8601
  updatedAt?: string;
  confirmedAt?: string;
}
```

### ChatMessageDTO
```typescript
{
  sessionId: string;
  role: string;              // "user"|"assistant"
  content: string;
  metadata?: string;         // JSON object as string
}
```

---

## 🔍 Example Workflow

### 1. Start Conversation
```bash
curl -X POST http://localhost:8080/api/chat/start
# Returns: { "sessionId": "session_...", "message": "👋 Xin chào..." }
```

### 2. Send Messages
```bash
curl -X POST http://localhost:8080/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "session_...",
    "content": "Tôi là Nguyễn Văn A",
    "role": "user"
  }'
```

### 3. Confirm When Ready
```bash
curl -X POST http://localhost:8080/api/chat/session_.../confirm
# Returns: { "success": true, "classRequestId": 1, ... }
```

### 4. Get All Confirmed
```bash
curl http://localhost:8080/api/requests/confirmed
# Returns: [{ "id": 1, "parentName": "...", ... }]
```

---

**Version**: 1.0.0  
**Last Updated**: 2024
