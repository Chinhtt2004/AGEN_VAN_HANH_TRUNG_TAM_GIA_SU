package com.tutoring.advisor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatMessageDTO {
    
    private String sessionId;
    private String role; // "user" or "assistant"
    private String content;
    private String metadata;
}
