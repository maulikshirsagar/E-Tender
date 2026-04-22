package com.etender.controller;

import com.etender.dto.response.UserResponse;
import com.etender.entity.User;
import com.etender.exception.*;
import com.etender.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /** GET /api/users - admin only */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponse> getAll() {
        return userRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    /** GET /api/users/me - own profile */
    @GetMapping("/me")
    public UserResponse getMe(Authentication auth) {
        return toResponse(getUser(auth));
    }

    /** PUT /api/users/me - update own profile */
    @PutMapping("/me")
    public UserResponse updateMe(@RequestBody Map<String, String> body, Authentication auth) {
        User user = getUser(auth);
        if (body.containsKey("fullName"))        user.setFullName(body.get("fullName"));
        if (body.containsKey("mobile"))          user.setMobile(body.get("mobile"));
        if (body.containsKey("organizationName")) user.setOrganizationName(body.get("organizationName"));
        return toResponse(userRepository.save(user));
    }

    /** PUT /api/users/me/password - change password */
    @PutMapping("/me/password")
    public ResponseEntity<String> changePassword(@RequestBody Map<String, String> body,
                                                 Authentication auth) {
        User user = getUser(auth);
        String current = body.get("currentPassword");
        String newPass  = body.get("newPassword");

        if (!passwordEncoder.matches(current, user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        if (newPass == null || newPass.length() < 6) {
            throw new BadRequestException("New password must be at least 6 characters");
        }

        user.setPassword(passwordEncoder.encode(newPass));
        userRepository.save(user);
        return ResponseEntity.ok("Password changed successfully");
    }

    /** GET /api/users/{id} - admin only */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse getById(@PathVariable Long id) {
        return toResponse(userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found")));
    }

    /** PUT /api/users/{id}/status - admin updates user status */
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse updateStatus(@PathVariable Long id,
                                     @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setStatus(User.UserStatus.valueOf(body.get("status")));
        return toResponse(userRepository.save(user));
    }

    // ---- Helpers ----
    private User getUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private UserResponse toResponse(User u) {
        return UserResponse.builder()
                .id(u.getId())
                .fullName(u.getFullName())
                .email(u.getEmail())
                .mobile(u.getMobile())
                .organizationName(u.getOrganizationName())
                .role(u.getRole().getName())
                .status(u.getStatus().name())
                .createdAt(u.getCreatedAt())
                .build();
    }
}
