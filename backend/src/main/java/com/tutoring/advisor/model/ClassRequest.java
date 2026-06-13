package com.tutoring.advisor.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "class_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClassRequest {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    // Parent Information
    private String parentName;
    private String parentEmail;
    private String parentPhone;
    
    // Required Information
    @Column(nullable = false)
    private String subject; // Môn học
    
    @Column(nullable = false)
    private String classLevel; // Lớp
    
    @Column(nullable = false)
    private String region; // Khu vực
    
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private LearningFormat learningFormat; // online/offline
    
    @Column(nullable = false)
    private Integer sessionsPerWeek; // Số buổi học mỗi tuần
    
    @Column(nullable = false)
    private String studyTime; // Thời gian học
    
    @Column(nullable = false)
    private Double budgetPerSession; // Ngân sách dự kiến (VND)
    
    // Additional Information
    private String studentName;
    private String studentAge;
    private String specificRequirements; // Yêu cầu đặc biệt
    private String studyGoals; // Mục tiêu học tập
    
    // Status
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestStatus status = RequestStatus.PENDING_CONFIRMATION;
    
    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    
    private LocalDateTime updatedAt;
    private LocalDateTime confirmedAt;
    
    // Conversation tracking
    @Column(columnDefinition = "TEXT")
    private String conversationHistory; // JSON format
    
    // Tutor matching
    private Long assignedTutorId;
    private LocalDateTime tutorAssignedAt;
}
