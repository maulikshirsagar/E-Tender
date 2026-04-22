package com.etender.controller;

import com.etender.entity.*;
import com.etender.exception.*;
import com.etender.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * REST API for document upload, listing, and verification.
 */
@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentRepository documentRepository;
    private final TenderRepository tenderRepository;
    private final BidRepository bidRepository;
    private final UserRepository userRepository;

    @Value("${app.upload.dir:./uploads}")
    private String uploadDir;

    /** POST /api/documents/upload */
    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "tenderId", required = false) Long tenderId,
            @RequestParam(value = "bidId", required = false) Long bidId,
            Authentication auth) throws IOException {

        User uploader = getUser(auth);

        // Save file to disk
        Path uploadPath = Paths.get(uploadDir);
        Files.createDirectories(uploadPath);
        String uniqueName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(uniqueName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        Document.DocumentBuilder builder = Document.builder()
                .fileName(file.getOriginalFilename())
                .fileType(file.getContentType())
                .filePath(filePath.toString())
                .uploadedBy(uploader)
                .verificationStatus(Document.VerificationStatus.PENDING);

        if (tenderId != null) {
            builder.tender(tenderRepository.findById(tenderId)
                    .orElseThrow(() -> new ResourceNotFoundException("Tender not found")));
        }
        if (bidId != null) {
            builder.bid(bidRepository.findById(bidId)
                    .orElseThrow(() -> new ResourceNotFoundException("Bid not found")));
        }

        Document saved = documentRepository.save(builder.build());

        return ResponseEntity.ok(Map.of(
                "id", saved.getId(),
                "fileName", saved.getFileName(),
                "status", saved.getVerificationStatus().name()
        ));
    }

    /** GET /api/documents - own docs for users, all for admin */
    @GetMapping
    public List<Map<String, Object>> getAll(Authentication auth) {
        boolean isAdmin = isAdmin(auth);
        List<Document> docs = isAdmin
                ? documentRepository.findAll()
                : documentRepository.findByUploadedById(getUser(auth).getId());
        return docs.stream().map(this::toMap).collect(Collectors.toList());
    }

    /** GET /api/documents/tender/{tenderId} */
    @GetMapping("/tender/{tenderId}")
    public List<Map<String, Object>> getByTender(@PathVariable Long tenderId) {
        return documentRepository.findByTenderId(tenderId)
                .stream().map(this::toMap).collect(Collectors.toList());
    }

    /** PUT /api/documents/{id}/verify - admin verifies or rejects */
    @PutMapping("/{id}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> verify(@PathVariable Long id,
                                      @RequestBody Map<String, String> body) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        doc.setVerificationStatus(
                Document.VerificationStatus.valueOf(body.get("status")));
        return toMap(documentRepository.save(doc));
    }

    /** DELETE /api/documents/{id} */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        documentRepository.deleteById(id);
        return ResponseEntity.ok("Document deleted");
    }

    // ---- Helpers ----
    private User getUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private boolean isAdmin(Authentication auth) {
        return auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private Map<String, Object> toMap(Document d) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", d.getId());
        m.put("fileName", d.getFileName());
        m.put("fileType", d.getFileType());
        m.put("tenderId", d.getTender() != null ? d.getTender().getId() : null);
        m.put("bidId", d.getBid() != null ? d.getBid().getId() : null);
        m.put("uploadedBy", d.getUploadedBy().getFullName());
        m.put("verificationStatus", d.getVerificationStatus().name());
        m.put("uploadedAt", d.getUploadedAt());
        return m;
    }
}
