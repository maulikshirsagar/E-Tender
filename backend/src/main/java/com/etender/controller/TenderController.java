package com.etender.controller;

import com.etender.dto.request.TenderRequest;
import com.etender.dto.response.TenderResponse;
import com.etender.entity.*;
import com.etender.exception.*;
import com.etender.repository.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tenders")
@RequiredArgsConstructor
public class TenderController {

    private final TenderRepository tenderRepository;
    private final UserRepository   userRepository;

    /** GET /api/tenders — Admin sees all, Supplier sees only OPEN */
    @GetMapping
    public List<TenderResponse> getAll(Authentication auth) {
        // Null-safe check — if auth is null treat as non-admin
        boolean isAdmin = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        List<Tender> list = isAdmin
                ? tenderRepository.findAll()
                : tenderRepository.findByStatus(Tender.TenderStatus.OPEN);

        return list.stream().map(this::toResponse).collect(Collectors.toList());
    }

    /** GET /api/tenders/{id} */
    @GetMapping("/{id}")
    public TenderResponse getById(@PathVariable Long id) {
        return toResponse(findTender(id));
    }

    /** GET /api/tenders/search?q= */
    @GetMapping("/search")
    public List<TenderResponse> search(@RequestParam String q) {
        return tenderRepository.search(q)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    /** GET /api/tenders/filter?category=&status= */
    @GetMapping("/filter")
    public List<TenderResponse> filter(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status) {
        return tenderRepository.findByFilters(category, status)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    /** POST /api/tenders — Admin only */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TenderResponse> create(
            @Valid @RequestBody TenderRequest request,
            Authentication auth) {

        User creator = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Tender tender = Tender.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .budget(request.getBudget())
                .deadline(request.getDeadline())
                .eligibility(request.getEligibility())
                .status(Tender.TenderStatus.valueOf(request.getStatus()))
                .createdBy(creator)
                .build();

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toResponse(tenderRepository.save(tender)));
    }

    /** PUT /api/tenders/{id} — Admin only */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public TenderResponse update(@PathVariable Long id,
                                 @Valid @RequestBody TenderRequest request) {
        Tender tender = findTender(id);
        tender.setTitle(request.getTitle());
        tender.setDescription(request.getDescription());
        tender.setCategory(request.getCategory());
        tender.setBudget(request.getBudget());
        tender.setDeadline(request.getDeadline());
        tender.setEligibility(request.getEligibility());
        tender.setStatus(Tender.TenderStatus.valueOf(request.getStatus()));
        return toResponse(tenderRepository.save(tender));
    }

    /** DELETE /api/tenders/{id} — Admin only */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        tenderRepository.delete(findTender(id));
        return ResponseEntity.ok("Tender deleted successfully");
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private Tender findTender(Long id) {
        return tenderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tender not found: " + id));
    }

    private TenderResponse toResponse(Tender t) {
        return TenderResponse.builder()
                .id(t.getId())
                .title(t.getTitle())
                .description(t.getDescription())
                .category(t.getCategory())
                .budget(t.getBudget())
                .deadline(t.getDeadline())
                .eligibility(t.getEligibility())
                .status(t.getStatus().name())
                .createdByName(t.getCreatedBy() != null ? t.getCreatedBy().getFullName() : "")
                .createdById(t.getCreatedBy()   != null ? t.getCreatedBy().getId()      : null)
                .createdAt(t.getCreatedAt())
                .build();
    }
}
