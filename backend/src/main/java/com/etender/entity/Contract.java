package com.etender.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

// ============================================================
// Contract Entity
// ============================================================
@Entity
@Table(name = "contracts")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Contract {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tender_id", nullable = false, unique = true)
    private Tender tender;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bid_id", nullable = false)
    private Bid bid;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "allotted_to", nullable = false)
    private User allottedTo;

    @Enumerated(EnumType.STRING)
    @Column(name = "contract_status", length = 20)
    private ContractStatus contractStatus = ContractStatus.PENDING;

    @Column(name = "award_date")
    private LocalDate awardDate;

    @Column(name = "contract_file", length = 500)
    private String contractFile;

    public enum ContractStatus { PENDING, APPROVED, REJECTED, ACTIVE, COMPLETED }
}
