package com.etender.controller;

import com.etender.entity.*;
import com.etender.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final TenderRepository tenderRepository;
    private final BidRepository bidRepository;
    private final UserRepository userRepository;
    private final ContractRepository contractRepository;

    /** GET /api/reports/tenders - tender status summary */
    @GetMapping("/tenders")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> tenderReport() {
        List<Tender> tenders = tenderRepository.findAll();
        Map<String, Long> byStatus = tenders.stream()
                .collect(Collectors.groupingBy(t -> t.getStatus().name(), Collectors.counting()));

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("totalTenders", tenders.size());
        report.put("byStatus", byStatus);
        report.put("tenders", tenders.stream().map(t -> Map.of(
                "id", t.getId(),
                "title", t.getTitle(),
                "category", t.getCategory() != null ? t.getCategory() : "",
                "status", t.getStatus().name(),
                "budget", t.getBudget(),
                "deadline", t.getDeadline(),
                "bidCount", bidRepository.findByTenderId(t.getId()).size()
        )).collect(Collectors.toList()));

        return report;
    }

    /** GET /api/reports/bids - bidder participation report */
    @GetMapping("/bids")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> bidReport() {
        List<Bid> bids = bidRepository.findAll();
        Map<String, Long> byStatus = bids.stream()
                .collect(Collectors.groupingBy(b -> b.getStatus().name(), Collectors.counting()));

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("totalBids", bids.size());
        report.put("byStatus", byStatus);
        report.put("bids", bids.stream().map(b -> Map.of(
                "id", b.getId(),
                "tenderTitle", b.getTender().getTitle(),
                "bidderName", b.getUser().getFullName(),
                "organization", b.getUser().getOrganizationName() != null ? b.getUser().getOrganizationName() : "",
                "bidAmount", b.getBidAmount(),
                "status", b.getStatus().name(),
                "submittedAt", b.getSubmittedAt()
        )).collect(Collectors.toList()));

        return report;
    }

    /** GET /api/reports/contracts - contract allotment report */
    @GetMapping("/contracts")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> contractReport() {
        List<Contract> contracts = contractRepository.findAll();
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("totalContracts", contracts.size());
        report.put("contracts", contracts.stream().map(c -> Map.of(
                "id", c.getId(),
                "tenderTitle", c.getTender().getTitle(),
                "awardedTo", c.getAllottedTo().getFullName(),
                "organization", c.getAllottedTo().getOrganizationName() != null ? c.getAllottedTo().getOrganizationName() : "",
                "bidAmount", c.getBid().getBidAmount(),
                "awardDate", c.getAwardDate() != null ? c.getAwardDate().toString() : "",
                "status", c.getContractStatus().name()
        )).collect(Collectors.toList()));

        return report;
    }
}
