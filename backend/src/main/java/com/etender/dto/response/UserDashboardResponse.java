package com.etender.dto.response;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserDashboardResponse {
    private long appliedTenders;
    private long submittedBids;
    private long approvedBids;
    private long rejectedBids;
    private long pendingBids;
    private long awardedContracts;
    private long uploadedDocuments;
    private long notificationsCount;
}
