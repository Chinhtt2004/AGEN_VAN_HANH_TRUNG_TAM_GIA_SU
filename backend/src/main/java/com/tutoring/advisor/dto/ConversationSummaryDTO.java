package com.tutoring.advisor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConversationSummaryDTO {
    
    private String parentName;
    private String parentEmail;
    private String parentPhone;
    private String studentName;
    private String studentAge;
    private String subject;
    private String classLevel;
    private String region;
    private String learningFormat;
    private Integer sessionsPerWeek;
    private String studyTime;
    private Double budgetPerSession;
    private String specificRequirements;
    private String studyGoals;
}
