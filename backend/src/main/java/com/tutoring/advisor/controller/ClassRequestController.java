package com.tutoring.advisor.controller;

import com.tutoring.advisor.dto.ClassRequestDTO;
import com.tutoring.advisor.model.ClassRequest;
import com.tutoring.advisor.model.RequestStatus;
import com.tutoring.advisor.service.ClassRequestService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/requests")
@CrossOrigin(origins = "*")
public class ClassRequestController {
    
    private final ClassRequestService classRequestService;
    
    public ClassRequestController(ClassRequestService classRequestService) {
        this.classRequestService = classRequestService;
    }
    
    /**
     * Gets a class request by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<ClassRequestDTO> getRequest(@PathVariable Long id) {
        try {
            ClassRequest request = classRequestService.getRequest(id);
            return ResponseEntity.ok(classRequestService.convertToDTO(request));
        } catch (Exception e) {
            log.error("Error getting request", e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
    
    /**
     * Gets all confirmed requests
     */
    @GetMapping("/confirmed")
    public ResponseEntity<List<ClassRequestDTO>> getConfirmedRequests() {
        try {
            List<ClassRequest> requests = classRequestService.getConfirmedRequests();
            List<ClassRequestDTO> dtos = requests.stream()
                .map(classRequestService::convertToDTO)
                .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            log.error("Error getting confirmed requests", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Gets requests by status
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<ClassRequestDTO>> getRequestsByStatus(@PathVariable String status) {
        try {
            RequestStatus requestStatus = RequestStatus.valueOf(status.toUpperCase());
            List<ClassRequest> requests = classRequestService.getRequestsByStatus(requestStatus);
            List<ClassRequestDTO> dtos = requests.stream()
                .map(classRequestService::convertToDTO)
                .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            log.error("Error getting requests by status", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Gets requests by region
     */
    @GetMapping("/region/{region}")
    public ResponseEntity<List<ClassRequestDTO>> getRequestsByRegion(@PathVariable String region) {
        try {
            List<ClassRequest> requests = classRequestService.getRequestsByRegion(region);
            List<ClassRequestDTO> dtos = requests.stream()
                .map(classRequestService::convertToDTO)
                .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            log.error("Error getting requests by region", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Gets requests by subject
     */
    @GetMapping("/subject/{subject}")
    public ResponseEntity<List<ClassRequestDTO>> getRequestsBySubject(@PathVariable String subject) {
        try {
            List<ClassRequest> requests = classRequestService.getRequestsBySubject(subject);
            List<ClassRequestDTO> dtos = requests.stream()
                .map(classRequestService::convertToDTO)
                .collect(Collectors.toList());
            return ResponseEntity.ok(dtos);
        } catch (Exception e) {
            log.error("Error getting requests by subject", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Updates request status
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<ClassRequestDTO> updateStatus(@PathVariable Long id, 
                                                       @RequestBody Map<String, String> body) {
        try {
            String status = body.get("status");
            RequestStatus requestStatus = RequestStatus.valueOf(status.toUpperCase());
            ClassRequest request = classRequestService.updateStatus(id, requestStatus);
            return ResponseEntity.ok(classRequestService.convertToDTO(request));
        } catch (Exception e) {
            log.error("Error updating request status", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Assigns a tutor to a request
     */
    @PostMapping("/{id}/assign-tutor")
    public ResponseEntity<Map<String, Object>> assignTutor(@PathVariable Long id,
                                                          @RequestBody Map<String, Long> body) {
        try {
            Long tutorId = body.get("tutorId");
            ClassRequest request = classRequestService.assignTutor(id, tutorId);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("classRequest", classRequestService.convertToDTO(request));
            response.put("message", "✅ Gia sư đã được gán thành công!");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error assigning tutor", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "OK");
        response.put("message", "Parent Advisor Agent is running");
        return ResponseEntity.ok(response);
    }
}
