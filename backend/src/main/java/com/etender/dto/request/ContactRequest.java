package com.etender.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ContactRequest {

    @NotBlank private String name;
    @NotBlank @Email private String email;
    private String subject;
    @NotBlank private String message;
}
