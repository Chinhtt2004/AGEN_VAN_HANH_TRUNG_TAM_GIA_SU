package com.tutoring.advisor.repository;

import com.tutoring.advisor.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    
    List<ChatMessage> findByConversationIdOrderByTimestampAsc(Long conversationId);
    
    @Query("SELECT m FROM ChatMessage m WHERE m.conversationId = :conversationId ORDER BY m.timestamp ASC")
    List<ChatMessage> findConversationHistory(Long conversationId);
}
