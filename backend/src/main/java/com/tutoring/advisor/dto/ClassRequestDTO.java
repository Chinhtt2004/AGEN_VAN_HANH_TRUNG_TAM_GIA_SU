package com.tutoring.advisor.dto;

import com.tutoring.advisor.model.RequestStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClassRequestDTO {
    
    private Long id;
    private String parentName;
    private String parentEmail;
    private String parentPhone;
    private String subject;
    private String classLevel;
    private String region;
    private String learningFormat;
    private Integer sessionsPerWeek;
    private String studyTime;
    private Double budgetPerSession;
    private String studentName;
    private String studentAge;
    private String specificRequirements;
    private String studyGoals;
    private RequestStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime confirmedAt;
}
