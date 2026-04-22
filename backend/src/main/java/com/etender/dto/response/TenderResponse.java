package com.etender.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TenderResponse {
    private Long id;
    private String title;
    private String description;
    private String category;
    private BigDecimal budget;
    private LocalDateTime deadline;
    private String eligibility;
    private String status;
    private String createdByName;
    private Long createdById;
    private LocalDateTime createdAt;
}
