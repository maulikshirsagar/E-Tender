package com.etender.controller;

import com.etender.entity.*;
import com.etender.exception.*;
import com.etender.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/**
 * REST API for Contract Allotment.
 */
@RestController
@RequestMapping("/api/contracts")
@RequiredArgsConstructor
public class ContractController {

    private final ContractRepository contractRepository;
    private final TenderRepository tenderRepository;
    private final BidRepository bidRepository;
    private final UserRepository userRepository;

    /** GET /api/contracts - admin: all; user: own */
    @GetMapping
    public List<Map<String, Object>> getAll(Authentication auth) {
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        List<Contract> list = isAdmin ? contractRepository.findAll()
                : contractRepository.findByAllottedToId(getUser(auth).getId());
        return list.stream().map(this::toMap).collect(Collectors.toList());
    }

    /** GET /api/contracts/{id} */
    @GetMapping("/{id}")
    public Map<String, Object> getById(@PathVariable Long id) {
        return toMap(contractRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contract not found")));
    }

    /** POST /api/contracts - admin allots a contract */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> allot(@RequestBody Map<String, Long> body) {
        Long tenderId = body.get("tenderId");
        Long bidId    = body.get("bidId");

        Tender tender = tenderRepository.findById(tenderId)
                .orElseThrow(() -> new ResourceNotFoundException("Tender not found"));
        Bid bid = bidRepository.findById(bidId)
                .orElseThrow(() -> new ResourceNotFoundException("Bid not found"));

        if (contractRepository.findByTenderId(tenderId).isPresent()) {
            throw new BadRequestException("Contract already allotted for this tender");
        }

        Contract contract = Contract.builder()
                .tender(tender)
                .bid(bid)
                .allottedTo(bid.getUser())
                .contractStatus(Contract.ContractStatus.APPROVED)
                .awardDate(LocalDate.now())
                .build();

        // Update tender status to AWARDED
        tender.setStatus(Tender.TenderStatus.AWARDED);
        tenderRepository.save(tender);

        return ResponseEntity.status(HttpStatus.CREATED).body(toMap(contractRepository.save(contract)));
    }

    /** PUT /api/contracts/{id}/status */
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> updateStatus(@PathVariable Long id,
                                            @RequestBody Map<String, String> body) {
        Contract c = contractRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contract not found"));
        c.setContractStatus(Contract.ContractStatus.valueOf(body.get("status")));
        return toMap(contractRepository.save(c));
    }

    private User getUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private Map<String, Object> toMap(Contract c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("tenderId", c.getTender().getId());
        m.put("tenderTitle", c.getTender().getTitle());
        m.put("bidId", c.getBid().getId());
        m.put("bidAmount", c.getBid().getBidAmount());
        m.put("allottedTo", c.getAllottedTo().getFullName());
        m.put("allottedToOrg", c.getAllottedTo().getOrganizationName());
        m.put("contractStatus", c.getContractStatus().name());
        m.put("awardDate", c.getAwardDate());
        return m;
    }
}
