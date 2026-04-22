package com.etender.controller;

import com.etender.dto.request.NotificationRequest;
import com.etender.entity.Notification;
import com.etender.exception.ResourceNotFoundException;
import com.etender.repository.NotificationRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notificationRepository;

    /** GET /api/notifications - returns notifications relevant to caller's role */
    @GetMapping
    public List<Notification> getForUser(Authentication auth) {
        String role = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")) ? "ADMIN" : "USER";
        return notificationRepository.findForRole(role);
    }

    /** POST /api/notifications - admin creates */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Notification> create(@Valid @RequestBody NotificationRequest req) {
        Notification n = Notification.builder()
                .title(req.getTitle())
                .message(req.getMessage())
                .targetRole(req.getTargetRole())
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(notificationRepository.save(n));
    }

    /** PUT /api/notifications/{id} */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Notification update(@PathVariable Long id,
                               @Valid @RequestBody NotificationRequest req) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        n.setTitle(req.getTitle());
        n.setMessage(req.getMessage());
        n.setTargetRole(req.getTargetRole());
        return notificationRepository.save(n);
    }

    /** DELETE /api/notifications/{id} */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        notificationRepository.deleteById(id);
        return ResponseEntity.ok("Notification deleted");
    }
}
