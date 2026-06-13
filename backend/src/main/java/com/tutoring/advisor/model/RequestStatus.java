package com.tutoring.advisor.model;

public enum RequestStatus {
    IN_PROGRESS("Đang thu thập thông tin"),
    PENDING_CONFIRMATION("Chờ xác nhận"),
    CONFIRMED("Đã xác nhận"),
    TUTORS_BEING_FOUND("Đang tìm gia sư"),
    MATCHED("Đã tìm được gia sư"),
    ACTIVE("Đang học"),
    COMPLETED("Hoàn thành"),
    CANCELLED("Đã hủy");
    
    private final String vietnamese;
    
    RequestStatus(String vietnamese) {
        this.vietnamese = vietnamese;
    }
    
    public String getVietnamese() {
        return vietnamese;
    }
}
