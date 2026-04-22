package com.etender.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class FeedbackRequest {

    @NotNull @Min(1) @Max(5)
    private Integer rating;

    private String comment;
}
