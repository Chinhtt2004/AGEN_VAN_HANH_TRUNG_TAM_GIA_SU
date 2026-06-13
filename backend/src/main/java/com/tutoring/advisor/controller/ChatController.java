package com.tutoring.advisor.controller;

import com.tutoring.advisor.dto.ChatMessageDTO;
import com.tutoring.advisor.dto.ChatResponseDTO;
import com.tutoring.advisor.model.ChatMessage;
import com.tutoring.advisor.model.ClassRequest;
import com.tutoring.advisor.service.ChatService;
import com.tutoring.advisor.service.ClassRequestService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/chat")
@CrossOrigin(origins = "*")
public class ChatController {
    
    private final ChatService chatService;
    private final ClassRequestService classRequestService;
    
    public ChatController(ChatService chatService, ClassRequestService classRequestService) {
        this.chatService = chatService;
        this.classRequestService = classRequestService;
    }
    
    /**
     * Starts a new chat session
     */
    @PostMapping("/start")
    public ResponseEntity<Map<String, String>> startSession() {
        try {
            var conversation = chatService.startNewSession();
            
            Map<String, String> response = new HashMap<>();
            response.put("sessionId", conversation.getSessionId());
            response.put("message", "👋 Xin chào! Tôi là trợ lý tư vấn gia sư. Hôm nay tôi sẽ giúp bạn tìm gia sư phù hợp. Bạn vui lòng cho biết tên phụ huynh là gì ạ?");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error starting session", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Sends a message and gets AI response
     */
    @PostMapping("/message")
    public ResponseEntity<ChatResponseDTO> sendMessage(@RequestBody ChatMessageDTO messageDTO) {
        try {
            String sessionId = messageDTO.getSessionId();
            String userMessage = messageDTO.getContent();
            
            if (sessionId == null || sessionId.isEmpty() || userMessage == null || userMessage.isEmpty()) {
                return ResponseEntity.badRequest().build();
            }
            
            ChatResponseDTO response = chatService.processMessage(sessionId, userMessage);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error processing message", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Confirms the class request
     */
    @PostMapping("/{sessionId}/confirm")
    public ResponseEntity<Map<String, Object>> confirmRequest(@PathVariable String sessionId) {
        try {
            ClassRequest classRequest = chatService.confirmRequest(sessionId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("classRequestId", classRequest.getId());
            response.put("message", "✅ Yêu cầu của bạn đã được xác nhận! Chúng tôi sẽ tìm gia sư phù hợp và liên lạc lại sớm nhất.");
            response.put("classRequest", classRequestService.convertToDTO(classRequest));
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error confirming request", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Gets conversation history
     */
    @GetMapping("/{sessionId}/history")
    public ResponseEntity<List<ChatMessage>> getHistory(@PathVariable String sessionId) {
        try {
            List<ChatMessage> messages = chatService.getConversationHistory(sessionId);
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            log.error("Error getting conversation history", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Gets current class request state
     */
    @GetMapping("/{sessionId}/state")
    public ResponseEntity<Map<String, Object>> getState(@PathVariable String sessionId) {
        try {
            ClassRequest classRequest = chatService.getClassRequestState(sessionId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("classRequest", classRequestService.convertToDTO(classRequest));
            response.put("status", classRequest.getStatus().toString());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error getting state", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
