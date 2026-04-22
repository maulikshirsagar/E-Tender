package com.etender.controller;

import com.etender.dto.request.ContactRequest;
import com.etender.entity.ContactMessage;
import com.etender.repository.ContactMessageRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/contact")
@RequiredArgsConstructor
public class ContactController {

    private final ContactMessageRepository contactMessageRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<ContactMessage> getAll() { return contactMessageRepository.findAll(); }

    @PostMapping
    public ResponseEntity<String> submit(@Valid @RequestBody ContactRequest req) {
        ContactMessage msg = ContactMessage.builder()
                .name(req.getName()).email(req.getEmail())
                .subject(req.getSubject()).message(req.getMessage())
                .build();
        contactMessageRepository.save(msg);
        return ResponseEntity.status(HttpStatus.CREATED).body("Message sent successfully");
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        contactMessageRepository.deleteById(id);
        return ResponseEntity.ok("Message deleted");
    }
}
