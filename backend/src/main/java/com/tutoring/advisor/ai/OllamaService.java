package com.tutoring.advisor.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Component
public class OllamaService {
    
    @Value("${ai.ollama.url}")
    private String ollamaUrl;
    
    @Value("${ai.ollama.model}")
    private String ollamaModel;
    
    @Value("${ai.ollama.timeout}")
    private long timeout;
    
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    
    public OllamaService() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }
    
    public String chat(List<OllamaMessage> messages) {
        try {
            OllamaRequest request = OllamaRequest.builder()
                .model(ollamaModel)
                .messages(messages)
                .stream(false)
                .temperature(0.7)
                .top_k(40)
                .top_p(0.9)
                .build();
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<OllamaRequest> entity = new HttpEntity<>(request, headers);
            
            String url = ollamaUrl + "/api/chat";
            log.info("Calling Ollama API at: {}", url);
            
            OllamaResponse response = restTemplate.postForObject(url, entity, OllamaResponse.class);
            
            if (response != null && response.getMessage() != null) {
                return response.getMessage().getContent();
            }
            
        } catch (Exception e) {
            log.error("Error calling Ollama API", e);
        }
        
        return "Xin lỗi, tôi không thể xử lý yêu cầu của bạn lúc này.";
    }
    
    public String getModels() {
        try {
            String url = ollamaUrl + "/api/tags";
            JsonNode response = objectMapper.readTree(restTemplate.getForObject(url, String.class));
            return response.toString();
        } catch (Exception e) {
            log.error("Error getting models from Ollama", e);
            return null;
        }
    }
    
    public boolean isHealthy() {
        try {
            String url = ollamaUrl + "/api/tags";
            restTemplate.getForObject(url, String.class);
            return true;
        } catch (Exception e) {
            log.warn("Ollama service is not healthy", e);
            return false;
        }
    }
}
