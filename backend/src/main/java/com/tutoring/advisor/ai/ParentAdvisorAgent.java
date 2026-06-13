package com.tutoring.advisor.ai;

import com.tutoring.advisor.model.ClassRequest;
import com.tutoring.advisor.model.LearningFormat;
import com.tutoring.advisor.model.RequestStatus;
import com.tutoring.advisor.util.DataValidationUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Component
public class ParentAdvisorAgent {
    
    private final OllamaService ollamaService;
    
    public ParentAdvisorAgent(OllamaService ollamaService) {
        this.ollamaService = ollamaService;
    }
    
    /**
     * Generates an AI response based on the current state of the class request
     */
    public String generateResponse(ClassRequest classRequest, String userMessage) {
        List<String> missingFields = DataValidationUtil.getMissingFields(classRequest);
        
        // If all information is collected, show summary and ask for confirmation
        if (missingFields.isEmpty()) {
            return generateConfirmationMessage(classRequest);
        }
        
        // Generate context-aware question for missing field
        String nextField = getNextFieldToAsk(classRequest, missingFields);
        return generateQuestionForField(nextField, classRequest);
    }
    
    /**
     * Extracts information from user message and updates ClassRequest
     */
    public ClassRequest extractAndUpdateInfo(ClassRequest classRequest, String userMessage) {
        List<String> missingFields = DataValidationUtil.getMissingFields(classRequest);
        
        if (missingFields.isEmpty()) {
            return classRequest;
        }
        
        // Get the next field we're trying to collect
        String nextField = getNextFieldToAsk(classRequest, missingFields);
        
        // Extract value from user message
        String extractedValue = extractValue(nextField, userMessage);
        
        if (extractedValue != null && !extractedValue.isEmpty()) {
            return updateClassRequest(classRequest, nextField, extractedValue);
        }
        
        return classRequest;
    }
    
    /**
     * Determines which field to ask for next
     */
    private String getNextFieldToAsk(ClassRequest classRequest, List<String> missingFields) {
        // Priority order of fields to ask
        List<String> priority = Arrays.asList(
            "parentName",
            "parentEmail", 
            "parentPhone",
            "studentName",
            "subject",
            "classLevel",
            "region",
            "learningFormat",
            "sessionsPerWeek",
            "studyTime",
            "budgetPerSession"
        );
        
        for (String field : priority) {
            if (missingFields.contains(field)) {
                return field;
            }
        }
        
        return missingFields.get(0);
    }
    
    /**
     * Generates a contextual question for a specific field
     */
    private String generateQuestionForField(String field, ClassRequest classRequest) {
        Map<String, String> questions = new LinkedHashMap<>();
        
        questions.put("parentName", "👋 Xin chào! Tôi là trợ lý tư vấn gia sư. Trước tiên, tôi cần biết tên phụ huynh của em là gì ạ?");
        
        questions.put("parentEmail", "Cảm ơn " + (classRequest.getParentName() != null ? classRequest.getParentName() : "bạn") + 
            "! Bây giờ, vui lòng cung cấp email của phụ huynh để chúng tôi liên lạc lại ạ.");
        
        questions.put("parentPhone", "Cảm ơn email của bạn! Bây giờ vui lòng cho biết số điện thoại liên lạc ạ.");
        
        questions.put("studentName", "Tôi cần biết tên của học sinh. Tên em bé là gì ạ?");
        
        questions.put("subject", "Chúng tôi hỗ trợ nhiều môn học. Hãy chọn hoặc nhập tên môn học em cần gia sư:\n" +
            "- Toán\n- Tiếng Anh\n- Tiếng Việt\n- Khoa học\n- Lịch sử\n- Địa lý\n- Tin học\n- Các môn khác\n\nMôn học của em là gì ạ?");
        
        questions.put("classLevel", "Em đang học lớp mấy ạ? (VD: Lớp 6, Lớp 10, Lớp 11, etc.)");
        
        questions.put("region", "Em ở khu vực nào? (VD: Quận 1, Quận Thủ Đức, Tây Hồ, etc.)");
        
        questions.put("learningFormat", "Em muốn học online hay offline ạ?\n" +
            "- Online: học qua video call\n" +
            "- Offline: học trực tiếp tại nhà hoặc tại trung tâm\n" +
            "- Hybrid: kết hợp cả hai\n\nHình thức học của em là gì ạ?");
        
        questions.put("sessionsPerWeek", "Em muốn học bao nhiêu buổi mỗi tuần? (VD: 1, 2, 3 buổi)");
        
        questions.put("studyTime", "Thời gian học của em là khi nào? Vui lòng cho biết các khung giờ em có thể học.\n" +
            "(VD: Thứ 2, 4, 6 từ 18h-19h30)");
        
        questions.put("budgetPerSession", "Ngân sách dự kiến cho mỗi buổi học là bao nhiêu (VNĐ)? \n" +
            "(Gia sư thường tính từ 100k - 500k+ tùy vào trình độ và môn học)");
        
        return questions.getOrDefault(field, "Bạn vui lòng cung cấp thêm thông tin về " + 
            DataValidationUtil.getFieldVietnameseName(field) + "?");
    }
    
    /**
     * Extracts value from user message based on field type
     */
    private String extractValue(String field, String userMessage) {
        String message = userMessage.toLowerCase().trim();
        
        switch (field) {
            case "parentName":
            case "studentName":
                // For names, typically the entire message or first meaningful part
                return extractName(userMessage);
                
            case "parentEmail":
                return extractEmail(userMessage);
                
            case "parentPhone":
                return extractPhoneNumber(userMessage);
                
            case "subject":
                return extractSubject(message);
                
            case "classLevel":
                return extractClassLevel(userMessage);
                
            case "region":
                // For now, accept as is
                return userMessage;
                
            case "learningFormat":
                return extractLearningFormat(message);
                
            case "sessionsPerWeek":
                return extractNumber(userMessage);
                
            case "studyTime":
                // Complex extraction - for now accept as is
                return userMessage;
                
            case "budgetPerSession":
                return extractBudget(userMessage);
                
            default:
                return userMessage;
        }
    }
    
    private String extractName(String text) {
        // Simple approach: take the first part or meaningful words
        String[] words = text.trim().split("\\s+");
        if (words.length > 0) {
            return Arrays.stream(words)
                .filter(w -> w.length() > 1 && !w.matches(".*\\d+.*"))
                .limit(3)
                .reduce((a, b) -> a + " " + b)
                .orElse(text.trim());
        }
        return text.trim();
    }
    
    private String extractEmail(String text) {
        Pattern pattern = Pattern.compile("[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+");
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return matcher.group();
        }
        return null;
    }
    
    private String extractPhoneNumber(String text) {
        // Vietnam phone number pattern
        Pattern pattern = Pattern.compile("(?:\\+?84|0)(?:\\d{9}|\\d{8}|\\d{7,10})");
        Matcher matcher = pattern.matcher(text.replaceAll("\\s+", ""));
        if (matcher.find()) {
            return matcher.group();
        }
        return null;
    }
    
    private String extractSubject(String message) {
        String[] subjects = {"toán", "tiếng anh", "tiếng việt", "khoa học", "lịch sử", 
                            "địa lý", "tin học", "hóa", "vật lý", "sinh", "anh"};
        for (String subject : subjects) {
            if (message.contains(subject)) {
                return subject;
            }
        }
        return null;
    }
    
    private String extractClassLevel(String text) {
        Pattern pattern = Pattern.compile("lớp\\s*(\\d+)", Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return "Lớp " + matcher.group(1);
        }
        return null;
    }
    
    private String extractLearningFormat(String message) {
        if (message.contains("online")) return "ONLINE";
        if (message.contains("offline") || message.contains("trực tiếp")) return "OFFLINE";
        if (message.contains("hybrid") || message.contains("kết hợp")) return "HYBRID";
        return null;
    }
    
    private String extractNumber(String text) {
        Pattern pattern = Pattern.compile("\\d+");
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return matcher.group();
        }
        return null;
    }
    
    private String extractBudget(String text) {
        Pattern pattern = Pattern.compile("(\\d+)");
        Matcher matcher = pattern.matcher(text.replaceAll(",", "").replaceAll("\\.", ""));
        if (matcher.find()) {
            return matcher.group(1);
        }
        return null;
    }
    
    /**
     * Updates the ClassRequest with extracted information
     */
    private ClassRequest updateClassRequest(ClassRequest classRequest, String field, String value) {
        try {
            switch (field) {
                case "parentName":
                    classRequest.setParentName(value);
                    break;
                case "parentEmail":
                    classRequest.setParentEmail(value);
                    break;
                case "parentPhone":
                    classRequest.setParentPhone(value);
                    break;
                case "studentName":
                    classRequest.setStudentName(value);
                    break;
                case "subject":
                    classRequest.setSubject(value);
                    break;
                case "classLevel":
                    classRequest.setClassLevel(value);
                    break;
                case "region":
                    classRequest.setRegion(value);
                    break;
                case "learningFormat":
                    classRequest.setLearningFormat(LearningFormat.valueOf(value));
                    break;
                case "sessionsPerWeek":
                    classRequest.setSessionsPerWeek(Integer.parseInt(value));
                    break;
                case "studyTime":
                    classRequest.setStudyTime(value);
                    break;
                case "budgetPerSession":
                    classRequest.setBudgetPerSession(Double.parseDouble(value));
                    break;
            }
        } catch (Exception e) {
            log.error("Error updating ClassRequest field: {}", field, e);
        }
        
        return classRequest;
    }
    
    /**
     * Generates confirmation message with summary
     */
    private String generateConfirmationMessage(ClassRequest classRequest) {
        StringBuilder summary = new StringBuilder();
        summary.append("✅ Cảm ơn bạn đã cung cấp đầy đủ thông tin! Đây là bản tóm tắt:\n\n");
        
        summary.append("👤 **THÔNG TIN PHỤ HUYNH**\n");
        summary.append("- Tên: ").append(classRequest.getParentName()).append("\n");
        summary.append("- Email: ").append(classRequest.getParentEmail()).append("\n");
        summary.append("- SĐT: ").append(classRequest.getParentPhone()).append("\n\n");
        
        summary.append("📚 **THÔNG TIN HỌC SINH**\n");
        summary.append("- Tên: ").append(classRequest.getStudentName() != null ? classRequest.getStudentName() : "Chưa cập nhật").append("\n");
        summary.append("- Lớp: ").append(classRequest.getClassLevel()).append("\n");
        summary.append("- Môn học: ").append(classRequest.getSubject()).append("\n\n");
        
        summary.append("📖 **THÔNG TIN LỚP HỌC**\n");
        summary.append("- Khu vực: ").append(classRequest.getRegion()).append("\n");
        summary.append("- Hình thức: ").append(classRequest.getLearningFormat().getDisplay()).append("\n");
        summary.append("- Buổi/tuần: ").append(classRequest.getSessionsPerWeek()).append("\n");
        summary.append("- Thời gian: ").append(classRequest.getStudyTime()).append("\n");
        summary.append("- Ngân sách: ").append(String.format("%,.0f VNĐ/buổi", classRequest.getBudgetPerSession())).append("\n\n");
        
        summary.append("Bạn có chắc chắn với những thông tin trên không? (Vui lòng trả lời \"Có\" hoặc \"Không\")");
        
        return summary.toString();
    }
    
    public String generateSystemPrompt() {
        return """
            Bạn là một trợ lý tư vấn chuyên nghiệp cho trung tâm gia sư. Nhiệm vụ của bạn là:
            
            1. Tương tác thân thiện, chuyên nghiệp với phụ huynh
            2. Thu thập thông tin cần thiết: môn học, lớp, khu vực, hình thức học, số buổi/tuần, thời gian học, ngân sách
            3. Xác nhận thông tin trước khi tạo yêu cầu
            4. Cung cấp lời khuyên hữu ích dựa trên nhu cầu của phụ huynh
            
            Luôn:
            - Nói tiếng Việt lịch sự và chuyên nghiệp
            - Hỏi từng trường một để tránh quá tải thông tin
            - Xác nhận lại thông tin để đảm bảo chính xác
            - Cung cấp thông tin hữu ích về tiêu chuẩn gia sư và giá cả
            
            Không bao giờ:
            - Yêu cầu thông tin ngoài phạm vi cần thiết
            - Từ chối phục vụ hoặc không tôn trọng phụ huynh
            """;
    }
}
