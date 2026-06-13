package com.tutoring.advisor.ai;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OllamaRequest {
    private String model;
    private List<OllamaMessage> messages;
    private boolean stream;
    private double temperature;
    private int top_k;
    private double top_p;
}
