-- Create tables for Parent Advisor Agent System

-- Class Requests Table
CREATE TABLE IF NOT EXISTS class_requests (
    id BIGSERIAL PRIMARY KEY,
    parent_name VARCHAR(255),
    parent_email VARCHAR(255),
    parent_phone VARCHAR(20),
    subject VARCHAR(100) NOT NULL,
    class_level VARCHAR(50) NOT NULL,
    region VARCHAR(100) NOT NULL,
    learning_format VARCHAR(20) NOT NULL,
    sessions_per_week INTEGER NOT NULL,
    study_time VARCHAR(255) NOT NULL,
    budget_per_session DECIMAL(15, 2) NOT NULL,
    student_name VARCHAR(255),
    student_age VARCHAR(10),
    specific_requirements TEXT,
    study_goals TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'IN_PROGRESS',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    confirmed_at TIMESTAMP,
    assigned_tutor_id BIGINT,
    tutor_assigned_at TIMESTAMP,
    conversation_history TEXT
);

-- Chat Conversations Table
CREATE TABLE IF NOT EXISTS chat_conversations (
    id BIGSERIAL PRIMARY KEY,
    class_request_id BIGINT NOT NULL,
    session_id VARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (class_request_id) REFERENCES class_requests(id) ON DELETE CASCADE
);

-- Chat Messages Table
CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGSERIAL PRIMARY KEY,
    conversation_id BIGINT NOT NULL,
    role VARCHAR(20) NOT NULL, -- 'user' or 'assistant'
    content TEXT NOT NULL,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    metadata TEXT,
    FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE
);

-- Indexes for better query performance
CREATE INDEX idx_class_requests_status ON class_requests(status);
CREATE INDEX idx_class_requests_parent_email ON class_requests(parent_email);
CREATE INDEX idx_class_requests_region ON class_requests(region);
CREATE INDEX idx_class_requests_subject ON class_requests(subject);
CREATE INDEX idx_chat_conversations_session_id ON chat_conversations(session_id);
CREATE INDEX idx_chat_conversations_class_request_id ON chat_conversations(class_request_id);
CREATE INDEX idx_chat_messages_conversation_id ON chat_messages(conversation_id);
CREATE INDEX idx_chat_messages_timestamp ON chat_messages(timestamp);
