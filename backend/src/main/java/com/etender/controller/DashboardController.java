package com.etender.controller;

import com.etender.dto.response.*;
import com.etender.entity.*;
import com.etender.exception.ResourceNotFoundException;
import com.etender.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final TenderRepository tenderRepository;
    private final BidRepository bidRepository;
    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final ContractRepository contractRepository;

    /** GET /api/dashboard/admin */
    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminDashboardResponse adminDashboard() {
        return AdminDashboardResponse.builder()
                .totalTenders(tenderRepository.count())
                .activeTenders(tenderRepository.countByStatus(Tender.TenderStatus.OPEN))
                .closedTenders(tenderRepository.countByStatus(Tender.TenderStatus.CLOSED))
                .totalBids(bidRepository.count())
                .pendingBids(bidRepository.countByStatus(Bid.BidStatus.PENDING))
                .approvedBids(bidRepository.countByStatus(Bid.BidStatus.APPROVED))
                .verifiedDocuments(documentRepository.countByVerificationStatus(Document.VerificationStatus.VERIFIED))
                .pendingDocuments(documentRepository.countByVerificationStatus(Document.VerificationStatus.PENDING))
                .totalUsers(userRepository.count())
                .totalNotifications(notificationRepository.count())
                .totalContracts(contractRepository.count())
                .build();
    }

    /** GET /api/dashboard/user */
    @GetMapping("/user")
    @PreAuthorize("hasRole('USER')")
    public UserDashboardResponse userDashboard(Authentication auth) {
        Long userId = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found")).getId();

        return UserDashboardResponse.builder()
                .appliedTenders(bidRepository.countByUserId(userId))
                .submittedBids(bidRepository.countByUserId(userId))
                .approvedBids(bidRepository.countByUserIdAndStatus(userId, Bid.BidStatus.APPROVED))
                .rejectedBids(bidRepository.countByUserIdAndStatus(userId, Bid.BidStatus.REJECTED))
                .pendingBids(bidRepository.countByUserIdAndStatus(userId, Bid.BidStatus.PENDING))
                .awardedContracts(contractRepository.countByAllottedToId(userId))
                .uploadedDocuments(documentRepository.countByUploadedById(userId))
                .notificationsCount(notificationRepository.findForRole("USER").size())
                .build();
    }
}
