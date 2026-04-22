package com.etender.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "bids")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Bid {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tender_id", nullable = false)
    private Tender tender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "bid_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal bidAmount;

    @Column(name = "proposal_text", columnDefinition = "TEXT")
    private String proposalText;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private BidStatus status = BidStatus.PENDING;

    @Column(name = "evaluation_remark", columnDefinition = "TEXT")
    private String evaluationRemark;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt = LocalDateTime.now();

    public enum BidStatus { PENDING, APPROVED, REJECTED, WITHDRAWN }
}
