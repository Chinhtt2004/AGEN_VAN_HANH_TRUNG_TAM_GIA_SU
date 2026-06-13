# System Architecture - Parent Advisor Agent

## 🏛️ Overall Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│ React Web Browser                                                 │
│ - ChatWindow Component                                           │
│ - Message Display & Input                                       │
│ - State Management (Zustand)                                    │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP/REST + Axios
┌──────────────────────────▼──────────────────────────────────────┐
│                      API GATEWAY LAYER                           │
├─────────────────────────────────────────────────────────────────┤
│ Spring Boot REST Controllers                                    │
│ - ChatController (/chat/*)                                      │
│ - ClassRequestController (/requests/*)                          │
│ - Error Handling & CORS                                         │
└──────────────────────────┬──────────────────────────────────────┘
                           │
            ┌──────────────┼──────────────┐
            │              │              │
   ┌────────▼────┐ ┌──────▼──────┐ ┌────▼──────┐
   │   Services  │ │   AI Agent  │ │ Ollama    │
   │   Layer     │ │   Logic     │ │ Service   │
   └──────┬──────┘ └──────┬──────┘ └────┬──────┘
          │               │              │
    ┌─────▼───────────────▼──────────────▼──────┐
    │        Business Logic Layer                │
    ├─────────────────────────────────────────┤
    │ ParentAdvisorAgent                      │
    │  - Information Extraction               │
    │  - Data Validation                      │
    │  - Confirmation Logic                   │
    │                                         │
    │ ChatService                             │
    │  - Conversation Management              │
    │  - Message Processing                   │
    │  - Session Handling                     │
    │                                         │
    │ ClassRequestService                     │
    │  - CRUD Operations                      │
    │  - Status Management                    │
    │  - Tutor Assignment                     │
    └─────────────┬──────────────┬────────────┘
                  │              │
        ┌─────────▼────┐  ┌──────▼──────┐
        │  Repository  │  │  Ollama     │
        │  (JPA)       │  │  HTTP API   │
        └─────────┬────┘  └──────┬──────┘
                  │              │
        ┌─────────▼────┐  ┌──────▼──────┐
        │ PostgreSQL   │  │   Qwen3     │
        │ Database     │  │   Model     │
        └──────────────┘  └─────────────┘
```

## 📦 Component Architecture

### 1. Frontend (React)
```
src/
├── components/
│   └── ChatWindow.jsx         # Main chat interface
│       - Message display area
│       - Message input form
│       - Confirmation buttons
│       - Status indicators
│
├── services/
│   └── api.js                 # Axios HTTP client
│       - chatAPI (start, message, confirm, history)
│       - classRequestAPI (CRUD operations)
│
├── utils/
│   └── store.js               # Zustand state management
│       - sessionId state
│       - messages array
│       - classRequest object
│       - status tracking
│
├── styles/
│   ├── ChatWindow.css         # Component styling
│   └── App.css                # Global styles
│
└── pages/
    └── (For future expansion)
```

### 2. Backend (Spring Boot)

```
src/main/java/com/tutoring/advisor/
├── controller/
│   ├── ChatController          # REST endpoints for chat
│   └── ClassRequestController  # REST endpoints for requests
│
├── service/
│   ├── ChatService            # Chat business logic
│   └── ClassRequestService    # Request business logic
│
├── repository/
│   ├── ClassRequestRepository  # DB access for requests
│   ├── ChatConversationRepo    # DB access for conversations
│   └── ChatMessageRepository   # DB access for messages
│
├── model/ (JPA Entities)
│   ├── ClassRequest           # Main request entity
│   ├── ChatConversation       # Session tracking
│   ├── ChatMessage            # Message history
│   ├── LearningFormat         # Enum: ONLINE/OFFLINE/HYBRID
│   ├── RequestStatus          # Enum: status values
│   ├── ConversationStatus     # Enum: session status
│   └── MessageRole            # Enum: USER/ASSISTANT
│
├── ai/
│   ├── ParentAdvisorAgent     # Core AI logic
│   │   - extractAndUpdateInfo()
│   │   - generateResponse()
│   │   - generateConfirmationMessage()
│   │   - Smart field extraction (Regex + NLP)
│   │
│   ├── OllamaService          # Ollama API wrapper
│   │   - chat()
│   │   - getModels()
│   │   - isHealthy()
│   │
│   ├── OllamaRequest          # Request model
│   ├── OllamaResponse         # Response model
│   └── OllamaMessage          # Message model
│
├── dto/
│   ├── ClassRequestDTO
│   ├── ChatMessageDTO
│   ├── ChatResponseDTO
│   ├── MissingFieldDTO
│   └── ConversationSummaryDTO
│
├── util/
│   ├── DataValidationUtil     # Validation logic
│   └── JsonUtil               # JSON utilities
│
├── config/
│   └── CorsConfig             # CORS configuration
│
└── ParentAdvisorAgentApplication.java  # Main class
```

### 3. Database (PostgreSQL)

```sql
Schema:

class_requests (Main table)
├── id (PK)
├── parent_name, email, phone
├── subject, class_level, region
├── learning_format, sessions_per_week
├── study_time, budget_per_session
├── student_name, student_age
├── specific_requirements, study_goals
├── status, created_at, updated_at, confirmed_at
└── assigned_tutor_id, tutor_assigned_at

chat_conversations
├── id (PK)
├── class_request_id (FK)
├── session_id (Unique)
├── status, created_at, updated_at
└── Indexes on session_id, class_request_id

chat_messages
├── id (PK)
├── conversation_id (FK)
├── role (USER | ASSISTANT)
├── content (TEXT)
├── timestamp
└── metadata (JSON)
```

### 4. AI Layer

```
ParentAdvisorAgent Flow:

1. extractAndUpdateInfo()
   ├── Get current missing fields
   ├── Determine which field to ask next
   ├── Extract value from user message
   │   ├── Name extraction
   │   ├── Email regex
   │   ├── Phone number pattern
   │   ├── Subject matching
   │   └── Number parsing
   └── Update ClassRequest entity

2. generateResponse()
   ├── Check if data is complete
   ├── If complete → showConfirmation()
   └── If not → askNextQuestion()

3. generateConfirmationMessage()
   ├── Format all collected data
   ├── Show Vietnamese summary
   └── Ask for confirmation

4. Information Extraction Patterns

   Email: [A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+
   Phone: (?:\+?84|0)(?:\d{9}|\d{8}|\d{7,10})
   Class: lớp\s*(\d+)
   Subject: Match against predefined list
   Number: \d+ for sessions, budget
   Format: online|offline|hybrid|kết hợp
```

## 🔄 Request-Response Flow

### New Session Flow
```
1. User opens app
2. Frontend calls POST /chat/start
3. Backend creates:
   - New ClassRequest entity (status=IN_PROGRESS)
   - New ChatConversation with sessionId
4. Returns sessionId + greeting message
5. Frontend stores sessionId in Zustand
```

### Chat Message Flow
```
1. User types and sends message
2. Frontend calls POST /chat/message with:
   - sessionId
   - message content
   - role = "user"

3. Backend:
   a) Save user message to DB
   b) Extract info from message using Agent
   c) Update ClassRequest entity
   d) Check if all required fields are collected
   e) Generate response (question or confirmation)
   f) Save AI response to DB
   g) Return response with status

4. Frontend:
   a) Add user message to UI
   b) Add AI response to UI
   c) Update status badge
   d) If status = PENDING_CONFIRMATION
      → Show confirmation buttons
```

### Confirmation Flow
```
1. User clicks "Xác nhận thông tin"
2. Frontend calls POST /chat/{sessionId}/confirm

3. Backend:
   a) Validate all required fields are present
   b) Update ClassRequest status = CONFIRMED
   c) Set confirmedAt timestamp
   d) Generate success message
   e) Return classRequestId

4. Frontend:
   a) Show success message
   b) Display next steps
   c) Offer "Tạo yêu cầu mới" button
```

## 🔐 Data Flow Security

```
Frontend → Backend:
├── HTTPS only (in production)
├── CORS validation
└── Request validation

Backend → Database:
├── JPA prepared statements (SQL injection protection)
├── Transaction management
└── Entity relationships

Backend → Ollama:
├── HTTP local connection
├── Timeout handling
├── Error recovery
└── Model validation
```

## 📊 State Management

### Frontend State (Zustand)
```javascript
{
  sessionId: string,
  messages: [
    { role: "user"|"assistant", content, timestamp }
  ],
  classRequest: ClassRequestDTO | null,
  status: "IN_PROGRESS"|"PENDING_CONFIRMATION"|"CONFIRMED",
  isLoading: boolean,
  error: string | null
}
```

### Backend Session State (Database)
```
ClassRequest entity tracks:
- Missing fields
- Collected information
- Confirmation status
- Conversation history (JSON)

ChatConversation tracks:
- Session lifecycle
- Message count
- Last activity timestamp
```

## 🎯 Key Design Patterns

### 1. **Agent Pattern**
ParentAdvisorAgent encapsulates all AI logic and interaction rules.

### 2. **Service Layer Pattern**
- ChatService handles session/message operations
- ClassRequestService handles request operations
- OllamaService handles external AI API

### 3. **Repository Pattern**
JPA repositories abstract database operations.

### 4. **DTO Pattern**
Data Transfer Objects separate API contracts from internal models.

### 5. **Factory Pattern**
- OllamaRequest/Response factory for API communication
- ChatConversation factory for new sessions

## 🚀 Performance Considerations

### Database Optimization
```sql
-- Indexes created for:
- status (quick filtering)
- parent_email (duplicate check)
- region (tutor search)
- subject (tutor search)
- session_id (session lookup)
```

### API Optimization
```
- Lazy loading relationships
- Pagination for list endpoints
- Caching (future enhancement)
- Connection pooling (Hikari)
```

### AI Optimization
```
- Async message processing (future)
- Streaming responses (future)
- Model caching
- Timeout configuration
```

## 🔧 Scalability

### Horizontal Scaling
```
- Stateless backend services
- Database connection pooling
- Load balancer for multiple instances
- Distributed session storage (Redis - future)
```

### Vertical Scaling
```
- Optimize Ollama model size
- Increase database connection pool
- Add caching layer
- Async processing
```

## 📈 Monitoring & Logging

### Backend Logging
```
- Spring Boot logging levels configurable
- Request/response logging
- Error stack traces
- Performance metrics (future)
```

### Database Monitoring
```
- Query performance
- Connection pool status
- Slow query logs
```

### AI Monitoring
```
- Ollama availability checks
- Model performance
- Token usage (future)
```

---

**Version**: 1.0.0
