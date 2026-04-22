package com.etender.repository;

import com.etender.entity.Tender;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TenderRepository extends JpaRepository<Tender, Long> {

    List<Tender> findByStatus(Tender.TenderStatus status);

    @Query("SELECT t FROM Tender t WHERE " +
           "(:category IS NULL OR t.category = :category) AND " +
           "(:status   IS NULL OR t.status   = :status)")
    List<Tender> findByFilters(@Param("category") String category,
                               @Param("status")   String status);

    @Query("SELECT t FROM Tender t WHERE LOWER(t.title) LIKE LOWER(CONCAT('%',:q,'%')) " +
           "OR LOWER(t.description) LIKE LOWER(CONCAT('%',:q,'%'))")
    List<Tender> search(@Param("q") String query);

    long countByStatus(Tender.TenderStatus status);
}
