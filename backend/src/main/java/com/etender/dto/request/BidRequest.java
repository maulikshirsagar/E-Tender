package com.etender.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class BidRequest {

    @NotNull
    private Long tenderId;

    @NotNull @DecimalMin(value = "0.01", message = "Bid amount must be positive")
    private BigDecimal bidAmount;

    @NotBlank(message = "Proposal text is required")
    private String proposalText;
}
