package com.tutoring.advisor.service;

import com.tutoring.advisor.ai.ParentAdvisorAgent;
import com.tutoring.advisor.dto.ChatMessageDTO;
import com.tutoring.advisor.dto.ChatResponseDTO;
import com.tutoring.advisor.model.ClassRequest;
import com.tutoring.advisor.model.ChatConversation;
import com.tutoring.advisor.model.ChatMessage;
import com.tutoring.advisor.model.MessageRole;
import com.tutoring.advisor.model.RequestStatus;
import com.tutoring.advisor.repository.ClassRequestRepository;
import com.tutoring.advisor.repository.ChatConversationRepository;
import com.tutoring.advisor.repository.ChatMessageRepository;
import com.tutoring.advisor.util.DataValidationUtil;
import com.tutoring.advisor.util.JsonUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@Transactional
public class ChatService {
    
    private final ClassRequestRepository classRequestRepository;
    private final ChatConversationRepository chatConversationRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ParentAdvisorAgent parentAdvisorAgent;
    
    public ChatService(ClassRequestRepository classRequestRepository,
                      ChatConversationRepository chatConversationRepository,
                      ChatMessageRepository chatMessageRepository,
                      ParentAdvisorAgent parentAdvisorAgent) {
        this.classRequestRepository = classRequestRepository;
        this.chatConversationRepository = chatConversationRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.parentAdvisorAgent = parentAdvisorAgent;
    }
    
    /**
     * Starts a new conversation session
     */
    public ChatConversation startNewSession() {
        // Create new class request
        ClassRequest classRequest = new ClassRequest();
        classRequest.setStatus(RequestStatus.IN_PROGRESS);
        classRequest.setCreatedAt(LocalDateTime.now());
        classRequest = classRequestRepository.save(classRequest);
        
        // Create new conversation
        String sessionId = JsonUtil.generateSessionId();
        ChatConversation conversation = ChatConversation.builder()
            .classRequestId(classRequest.getId())
            .sessionId(sessionId)
            .createdAt(LocalDateTime.now())
            .build();
        conversation = chatConversationRepository.save(conversation);
        
        log.info("Started new session: {} for ClassRequest: {}", sessionId, classRequest.getId());
        
        return conversation;
    }
    
    /**
     * Processes user message and generates AI response
     */
    public ChatResponseDTO processMessage(String sessionId, String userMessage) {
        // Get or create conversation
        ChatConversation conversation = chatConversationRepository.findBySessionId(sessionId)
            .orElseThrow(() -> new RuntimeException("Session not found: " + sessionId));
        
        // Get the associated class request
        ClassRequest classRequest = classRequestRepository.findById(conversation.getClassRequestId())
            .orElseThrow(() -> new RuntimeException("ClassRequest not found"));
        
        // Save user message
        ChatMessage userMsg = ChatMessage.builder()
            .conversationId(conversation.getId())
            .role(MessageRole.USER)
            .content(userMessage)
            .timestamp(LocalDateTime.now())
            .build();
        chatMessageRepository.save(userMsg);
        
        // Extract information from user message
        classRequest = parentAdvisorAgent.extractAndUpdateInfo(classRequest, userMessage);
        
        // Check if all data is collected
        boolean isDataComplete = DataValidationUtil.isDataComplete(classRequest);
        
        String aiResponse;
        
        if (isDataComplete && classRequest.getStatus() == RequestStatus.IN_PROGRESS) {
            // If data is complete, show confirmation
            aiResponse = parentAdvisorAgent.generateConfirmationMessage(classRequest);
            classRequest.setStatus(RequestStatus.PENDING_CONFIRMATION);
        } else {
            // Otherwise, ask for next field
            aiResponse = parentAdvisorAgent.generateResponse(classRequest, userMessage);
        }
        
        // Save AI response
        ChatMessage aiMsg = ChatMessage.builder()
            .conversationId(conversation.getId())
            .role(MessageRole.ASSISTANT)
            .content(aiResponse)
            .timestamp(LocalDateTime.now())
            .build();
        chatMessageRepository.save(aiMsg);
        
        // Update class request
        classRequest.setUpdatedAt(LocalDateTime.now());
        classRequest = classRequestRepository.save(classRequest);
        
        // Update conversation
        conversation.setUpdatedAt(LocalDateTime.now());
        chatConversationRepository.save(conversation);
        
        // Build response
        return ChatResponseDTO.builder()
            .sessionId(sessionId)
            .message(aiResponse)
            .status(classRequest.getStatus().toString())
            .classRequest(null) // Will be populated separately if needed
            .build();
    }
    
    /**
     * Confirms the class request
     */
    public ClassRequest confirmRequest(String sessionId) {
        ChatConversation conversation = chatConversationRepository.findBySessionId(sessionId)
            .orElseThrow(() -> new RuntimeException("Session not found"));
        
        ClassRequest classRequest = classRequestRepository.findById(conversation.getClassRequestId())
            .orElseThrow(() -> new RuntimeException("ClassRequest not found"));
        
        // Verify all data is complete
        if (!DataValidationUtil.isDataComplete(classRequest)) {
            throw new RuntimeException("ClassRequest is not complete");
        }
        
        // Update status to confirmed
        classRequest.setStatus(RequestStatus.CONFIRMED);
        classRequest.setConfirmedAt(LocalDateTime.now());
        classRequest.setUpdatedAt(LocalDateTime.now());
        
        classRequest = classRequestRepository.save(classRequest);
        
        log.info("ClassRequest confirmed: {}", classRequest.getId());
        
        return classRequest;
    }
    
    /**
     * Gets conversation history
     */
    public List<ChatMessage> getConversationHistory(String sessionId) {
        ChatConversation conversation = chatConversationRepository.findBySessionId(sessionId)
            .orElseThrow(() -> new RuntimeException("Session not found"));
        
        return chatMessageRepository.findByConversationIdOrderByTimestampAsc(conversation.getId());
    }
    
    /**
     * Gets the current state of class request for a session
     */
    public ClassRequest getClassRequestState(String sessionId) {
        ChatConversation conversation = chatConversationRepository.findBySessionId(sessionId)
            .orElseThrow(() -> new RuntimeException("Session not found"));
        
        return classRequestRepository.findById(conversation.getClassRequestId())
            .orElseThrow(() -> new RuntimeException("ClassRequest not found"));
    }
}
