package com.tutoring.advisor.service;

import com.tutoring.advisor.dto.ClassRequestDTO;
import com.tutoring.advisor.model.ClassRequest;
import com.tutoring.advisor.model.RequestStatus;
import com.tutoring.advisor.repository.ClassRequestRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional
public class ClassRequestService {
    
    private final ClassRequestRepository classRequestRepository;
    
    public ClassRequestService(ClassRequestRepository classRequestRepository) {
        this.classRequestRepository = classRequestRepository;
    }
    
    /**
     * Creates a new class request
     */
    public ClassRequest createRequest(ClassRequest classRequest) {
        classRequest.setStatus(RequestStatus.IN_PROGRESS);
        classRequest.setCreatedAt(LocalDateTime.now());
        return classRequestRepository.save(classRequest);
    }
    
    /**
     * Gets a class request by ID
     */
    public ClassRequest getRequest(Long id) {
        return classRequestRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("ClassRequest not found: " + id));
    }
    
    /**
     * Gets all class requests by status
     */
    public List<ClassRequest> getRequestsByStatus(RequestStatus status) {
        return classRequestRepository.findByStatus(status);
    }
    
    /**
     * Gets all confirmed requests (ready for tutor matching)
     */
    public List<ClassRequest> getConfirmedRequests() {
        return classRequestRepository.findByStatus(RequestStatus.CONFIRMED);
    }
    
    /**
     * Updates request status
     */
    public ClassRequest updateStatus(Long id, RequestStatus newStatus) {
        ClassRequest request = getRequest(id);
        request.setStatus(newStatus);
        request.setUpdatedAt(LocalDateTime.now());
        return classRequestRepository.save(request);
    }
    
    /**
     * Assigns a tutor to a class request
     */
    public ClassRequest assignTutor(Long requestId, Long tutorId) {
        ClassRequest request = getRequest(requestId);
        request.setAssignedTutorId(tutorId);
        request.setTutorAssignedAt(LocalDateTime.now());
        request.setStatus(RequestStatus.MATCHED);
        request.setUpdatedAt(LocalDateTime.now());
        return classRequestRepository.save(request);
    }
    
    /**
     * Gets requests by region (for tutor search)
     */
    public List<ClassRequest> getRequestsByRegion(String region) {
        return classRequestRepository.findByRegion(region);
    }
    
    /**
     * Gets requests by subject
     */
    public List<ClassRequest> getRequestsBySubject(String subject) {
        return classRequestRepository.findBySubject(subject);
    }
    
    /**
     * Converts entity to DTO
     */
    public ClassRequestDTO convertToDTO(ClassRequest request) {
        return ClassRequestDTO.builder()
            .id(request.getId())
            .parentName(request.getParentName())
            .parentEmail(request.getParentEmail())
            .parentPhone(request.getParentPhone())
            .subject(request.getSubject())
            .classLevel(request.getClassLevel())
            .region(request.getRegion())
            .learningFormat(request.getLearningFormat() != null ? request.getLearningFormat().toString() : null)
            .sessionsPerWeek(request.getSessionsPerWeek())
            .studyTime(request.getStudyTime())
            .budgetPerSession(request.getBudgetPerSession())
            .studentName(request.getStudentName())
            .studentAge(request.getStudentAge())
            .specificRequirements(request.getSpecificRequirements())
            .studyGoals(request.getStudyGoals())
            .status(request.getStatus())
            .createdAt(request.getCreatedAt())
            .updatedAt(request.getUpdatedAt())
            .confirmedAt(request.getConfirmedAt())
            .build();
    }
}
