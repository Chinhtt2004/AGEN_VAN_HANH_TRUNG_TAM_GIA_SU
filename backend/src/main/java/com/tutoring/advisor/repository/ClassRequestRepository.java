package com.tutoring.advisor.repository;

import com.tutoring.advisor.model.ClassRequest;
import com.tutoring.advisor.model.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ClassRequestRepository extends JpaRepository<ClassRequest, Long> {
    
    List<ClassRequest> findByStatus(RequestStatus status);
    
    List<ClassRequest> findByParentEmail(String parentEmail);
    
    List<ClassRequest> findByCreatedAtAfter(LocalDateTime createdAt);
    
    Optional<ClassRequest> findFirstByStatusOrderByCreatedAtDesc(RequestStatus status);
    
    List<ClassRequest> findByRegion(String region);
    
    List<ClassRequest> findBySubject(String subject);
}
