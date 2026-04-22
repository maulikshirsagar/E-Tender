package com.etender.controller;

import com.etender.dto.request.FeedbackRequest;
import com.etender.entity.*;
import com.etender.exception.*;
import com.etender.repository.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/feedback")
@RequiredArgsConstructor
public class FeedbackController {

    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Map<String, Object>> getAll() {
        return feedbackRepository.findAll().stream().map(this::toMap).collect(Collectors.toList());
    }

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Map<String, Object>> submit(@Valid @RequestBody FeedbackRequest req,
                                                      Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Feedback f = Feedback.builder().user(user)
                .rating(req.getRating()).comment(req.getComment()).build();
        return ResponseEntity.status(HttpStatus.CREATED).body(toMap(feedbackRepository.save(f)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        feedbackRepository.deleteById(id);
        return ResponseEntity.ok("Feedback deleted");
    }

    private Map<String, Object> toMap(Feedback f) {
        return Map.of(
                "id", f.getId(),
                "userName", f.getUser().getFullName(),
                "rating", f.getRating(),
                "comment", f.getComment() != null ? f.getComment() : "",
                "createdAt", f.getCreatedAt()
        );
    }
}
