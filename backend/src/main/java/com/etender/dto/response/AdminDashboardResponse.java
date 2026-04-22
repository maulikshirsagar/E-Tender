package com.etender.dto.response;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AdminDashboardResponse {
    private long totalTenders;
    private long activeTenders;
    private long closedTenders;
    private long totalBids;
    private long pendingBids;
    private long approvedBids;
    private long verifiedDocuments;
    private long pendingDocuments;
    private long totalUsers;
    private long totalNotifications;
    private long totalContracts;
}
