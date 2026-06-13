package com.tutoring.advisor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatResponseDTO {
    
    private String sessionId;
    private String message;
    private String status; // "in_progress", "pending_confirmation", "confirmed"
    private ClassRequestDTO classRequest;
    private MissingFieldDTO missingFields;
}
