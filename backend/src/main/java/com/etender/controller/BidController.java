package com.etender.controller;

import com.etender.dto.request.BidRequest;
import com.etender.dto.response.BidResponse;
import com.etender.entity.*;
import com.etender.exception.*;
import com.etender.repository.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * REST API for Bid management.
 */
@RestController
@RequestMapping("/api/bids")
@RequiredArgsConstructor
public class BidController {

    private final BidRepository bidRepository;
    private final TenderRepository tenderRepository;
    private final UserRepository userRepository;

    /** GET /api/bids - admin: all bids; user: own bids */
    @GetMapping
    public List<BidResponse> getAll(Authentication auth) {
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        List<Bid> bids;
        if (isAdmin) {
            bids = bidRepository.findAll();
        } else {
            User user = getUser(auth);
            bids = bidRepository.findByUserId(user.getId());
        }
        return bids.stream().map(this::toResponse).collect(Collectors.toList());
    }

    /** GET /api/bids/tender/{tenderId} - admin only */
    @GetMapping("/tender/{tenderId}")
    @PreAuthorize("hasRole('ADMIN')")
    public List<BidResponse> getByTender(@PathVariable Long tenderId) {
        return bidRepository.findByTenderId(tenderId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    /** GET /api/bids/{id} */
    @GetMapping("/{id}")
    public BidResponse getById(@PathVariable Long id) {
        return toResponse(findBid(id));
    }

    /** POST /api/bids - user submits a bid */
    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<BidResponse> submit(@Valid @RequestBody BidRequest request,
                                              Authentication auth) {
        User user = getUser(auth);
        Tender tender = tenderRepository.findById(request.getTenderId())
                .orElseThrow(() -> new ResourceNotFoundException("Tender not found"));

        if (tender.getStatus() != Tender.TenderStatus.OPEN) {
            throw new BadRequestException("Tender is not open for bidding");
        }
        if (bidRepository.existsByTenderIdAndUserId(tender.getId(), user.getId())) {
            throw new BadRequestException("You have already submitted a bid for this tender");
        }

        Bid bid = Bid.builder()
                .tender(tender)
                .user(user)
                .bidAmount(request.getBidAmount())
                .proposalText(request.getProposalText())
                .status(Bid.BidStatus.PENDING)
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(bidRepository.save(bid)));
    }

    /** PUT /api/bids/{id} - user updates own bid before deadline */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public BidResponse update(@PathVariable Long id,
                              @Valid @RequestBody BidRequest request,
                              Authentication auth) {
        Bid bid = findBid(id);
        User user = getUser(auth);

        if (!bid.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You can only update your own bid");
        }
        if (bid.getStatus() != Bid.BidStatus.PENDING) {
            throw new BadRequestException("Only pending bids can be modified");
        }

        bid.setBidAmount(request.getBidAmount());
        bid.setProposalText(request.getProposalText());
        return toResponse(bidRepository.save(bid));
    }

    /** PUT /api/bids/{id}/withdraw - user withdraws own bid */
    @PutMapping("/{id}/withdraw")
    @PreAuthorize("hasRole('USER')")
    public BidResponse withdraw(@PathVariable Long id, Authentication auth) {
        Bid bid = findBid(id);
        User user = getUser(auth);

        if (!bid.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You can only withdraw your own bid");
        }
        if (bid.getStatus() != Bid.BidStatus.PENDING) {
            throw new BadRequestException("Only pending bids can be withdrawn");
        }

        bid.setStatus(Bid.BidStatus.WITHDRAWN);
        return toResponse(bidRepository.save(bid));
    }

    /** PUT /api/bids/{id}/evaluate - admin approves or rejects */
    @PutMapping("/{id}/evaluate")
    @PreAuthorize("hasRole('ADMIN')")
    public BidResponse evaluate(@PathVariable Long id,
                                @RequestBody Map<String, String> body) {
        Bid bid = findBid(id);
        String status = body.get("status");   // APPROVED or REJECTED
        String remark = body.get("remark");

        bid.setStatus(Bid.BidStatus.valueOf(status));
        bid.setEvaluationRemark(remark);
        return toResponse(bidRepository.save(bid));
    }

    // ---- Helpers ----
    private Bid findBid(Long id) {
        return bidRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bid not found: " + id));
    }

    private User getUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private BidResponse toResponse(Bid b) {
        return BidResponse.builder()
                .id(b.getId())
                .tenderId(b.getTender().getId())
                .tenderTitle(b.getTender().getTitle())
                .userId(b.getUser().getId())
                .userName(b.getUser().getFullName())
                .userOrganization(b.getUser().getOrganizationName())
                .bidAmount(b.getBidAmount())
                .proposalText(b.getProposalText())
                .status(b.getStatus().name())
                .evaluationRemark(b.getEvaluationRemark())
                .submittedAt(b.getSubmittedAt())
                .build();
    }
}
