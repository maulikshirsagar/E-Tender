package com.etender.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class BidResponse {
    private Long id;
    private Long tenderId;
    private String tenderTitle;
    private Long userId;
    private String userName;
    private String userOrganization;
    private BigDecimal bidAmount;
    private String proposalText;
    private String status;
    private String evaluationRemark;
    private LocalDateTime submittedAt;
}
