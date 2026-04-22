package com.etender.repository;

import com.etender.entity.Bid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BidRepository extends JpaRepository<Bid, Long> {
    List<Bid> findByTenderId(Long tenderId);
    List<Bid> findByUserId(Long userId);
    List<Bid> findByStatus(Bid.BidStatus status);
    boolean existsByTenderIdAndUserId(Long tenderId, Long userId);
    long countByStatus(Bid.BidStatus status);
    long countByUserId(Long userId);
    long countByUserIdAndStatus(Long userId, Bid.BidStatus status);
}
