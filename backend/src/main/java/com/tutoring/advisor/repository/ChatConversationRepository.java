package com.tutoring.advisor.repository;

import com.tutoring.advisor.model.ChatConversation;
import com.tutoring.advisor.model.ConversationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatConversationRepository extends JpaRepository<ChatConversation, Long> {
    
    Optional<ChatConversation> findBySessionId(String sessionId);
    
    List<ChatConversation> findByClassRequestId(Long classRequestId);
    
    List<ChatConversation> findByStatus(ConversationStatus status);
}
