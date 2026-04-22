package com.etender.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

// ====================================================
// Notification Request
// ====================================================
@Data
public class NotificationRequest {

    @NotBlank
    private String title;

    @NotBlank
    private String message;

    private String targetRole = "ALL";
}
