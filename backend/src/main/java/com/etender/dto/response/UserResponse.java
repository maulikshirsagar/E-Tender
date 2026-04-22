package com.etender.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserResponse {
    private Long id;
    private String fullName;
    private String email;
    private String mobile;
    private String organizationName;
    private String role;
    private String status;
    private LocalDateTime createdAt;
}
