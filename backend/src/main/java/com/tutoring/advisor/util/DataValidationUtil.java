package com.tutoring.advisor.util;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tutoring.advisor.dto.ConversationSummaryDTO;
import com.tutoring.advisor.model.ClassRequest;
import lombok.extern.slf4j.Slf4j;

import java.util.*;

@Slf4j
public class DataValidationUtil {
    
    private static final List<String> REQUIRED_FIELDS = Arrays.asList(
        "subject",      // Môn học
        "classLevel",   // Lớp
        "region",       // Khu vực
        "learningFormat", // Hình thức học
        "sessionsPerWeek", // Số buổi học
        "studyTime",    // Thời gian học
        "budgetPerSession" // Ngân sách
    );
    
    private static final List<String> PARENT_INFO_FIELDS = Arrays.asList(
        "parentName",
        "parentEmail",
        "parentPhone"
    );
    
    public static List<String> getMissingFields(ClassRequest request) {
        List<String> missing = new ArrayList<>();
        
        // Check required fields
        if (request.getSubject() == null || request.getSubject().isEmpty()) {
            missing.add("subject");
        }
        if (request.getClassLevel() == null || request.getClassLevel().isEmpty()) {
            missing.add("classLevel");
        }
        if (request.getRegion() == null || request.getRegion().isEmpty()) {
            missing.add("region");
        }
        if (request.getLearningFormat() == null) {
            missing.add("learningFormat");
        }
        if (request.getSessionsPerWeek() == null || request.getSessionsPerWeek() <= 0) {
            missing.add("sessionsPerWeek");
        }
        if (request.getStudyTime() == null || request.getStudyTime().isEmpty()) {
            missing.add("studyTime");
        }
        if (request.getBudgetPerSession() == null || request.getBudgetPerSession() <= 0) {
            missing.add("budgetPerSession");
        }
        
        // Check parent info
        if (request.getParentName() == null || request.getParentName().isEmpty()) {
            missing.add("parentName");
        }
        if (request.getParentEmail() == null || request.getParentEmail().isEmpty()) {
            missing.add("parentEmail");
        }
        if (request.getParentPhone() == null || request.getParentPhone().isEmpty()) {
            missing.add("parentPhone");
        }
        
        return missing;
    }
    
    public static boolean isDataComplete(ClassRequest request) {
        return getMissingFields(request).isEmpty();
    }
    
    public static String getFieldVietnameseName(String field) {
        Map<String, String> fieldNames = new HashMap<>();
        fieldNames.put("subject", "Môn học");
        fieldNames.put("classLevel", "Lớp học");
        fieldNames.put("region", "Khu vực");
        fieldNames.put("learningFormat", "Hình thức học");
        fieldNames.put("sessionsPerWeek", "Số buổi học/tuần");
        fieldNames.put("studyTime", "Thời gian học");
        fieldNames.put("budgetPerSession", "Ngân sách/buổi");
        fieldNames.put("parentName", "Họ tên phụ huynh");
        fieldNames.put("parentEmail", "Email phụ huynh");
        fieldNames.put("parentPhone", "Điện thoại phụ huynh");
        fieldNames.put("studentName", "Tên học sinh");
        fieldNames.put("studentAge", "Tuổi học sinh");
        
        return fieldNames.getOrDefault(field, field);
    }
}
