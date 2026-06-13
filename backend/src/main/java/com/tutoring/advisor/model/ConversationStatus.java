package com.tutoring.advisor.model;

public enum ConversationStatus {
    ACTIVE("Đang hoạt động"),
    COMPLETED("Hoàn thành"),
    CANCELLED("Đã hủy");
    
    private final String vietnamese;
    
    ConversationStatus(String vietnamese) {
        this.vietnamese = vietnamese;
    }
    
    public String getVietnamese() {
        return vietnamese;
    }
}
