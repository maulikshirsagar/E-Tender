package com.etender.controller;

import com.etender.entity.AboutContent;
import com.etender.repository.AboutContentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/about")
@RequiredArgsConstructor
public class AboutController {

    private final AboutContentRepository aboutContentRepository;

    @GetMapping
    public List<AboutContent> getAll() { return aboutContentRepository.findAll(); }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AboutContent> create(@RequestBody AboutContent content) {
        return ResponseEntity.status(HttpStatus.CREATED).body(aboutContentRepository.save(content));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public AboutContent update(@PathVariable Long id, @RequestBody AboutContent content) {
        AboutContent existing = aboutContentRepository.findById(id)
                .orElseThrow(() -> new com.etender.exception.ResourceNotFoundException("About content not found"));
        existing.setTitle(content.getTitle());
        existing.setDescription(content.getDescription());
        return aboutContentRepository.save(existing);
    }
}
