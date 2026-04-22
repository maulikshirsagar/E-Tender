package com.etender.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "tenders")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Tender {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 100)
    private String category;

    @Column(precision = 15, scale = 2)
    private BigDecimal budget;

    private LocalDateTime deadline;

    @Column(columnDefinition = "TEXT")
    private String eligibility;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private TenderStatus status = TenderStatus.DRAFT;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum TenderStatus { DRAFT, OPEN, CLOSED, AWARDED, CANCELLED }
}
