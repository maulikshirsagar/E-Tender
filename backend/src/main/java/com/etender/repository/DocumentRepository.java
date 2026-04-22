package com.etender.repository;

import com.etender.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByTenderId(Long tenderId);
    List<Document> findByBidId(Long bidId);
    List<Document> findByUploadedById(Long userId);
    List<Document> findByVerificationStatus(Document.VerificationStatus status);
    long countByVerificationStatus(Document.VerificationStatus status);
    long countByUploadedById(Long userId);
}
