package com.sargsoftech.sargcrm.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sargsoftech.sargcrm.dto.CollectionLinkRequest;
import com.sargsoftech.sargcrm.dto.CollectionResponses;
import com.sargsoftech.sargcrm.dto.CollectionSubmissionRequest;
import com.sargsoftech.sargcrm.entity.UserRole;
import com.sargsoftech.sargcrm.exception.ApiException;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class CollectionService {

    private final JdbcTemplate jdbc;
    private final PrivateAttachmentStorageService files;
    private final AuditService audit;
    private final Clock clock;
    private final ObjectMapper objectMapper;
    private final SecureRandom random = new SecureRandom();

    public CollectionService(
            JdbcTemplate jdbc,
            PrivateAttachmentStorageService files,
            AuditService audit,
            Clock clock,
            ObjectMapper objectMapper
    ) {
        this.jdbc = jdbc;
        this.files = files;
        this.audit = audit;
        this.clock = clock;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public CollectionResponses.CreatedLink createLink(CollectionLinkRequest request, UserPrincipal actor) {
        requireAdmin(actor);
        if (request.expiresInHours() == null || request.expiresInHours() < 1 || request.expiresInHours() > 720) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Collection links must expire within 1 to 720 hours");
        }
        String category = request.category().trim().toUpperCase(Locale.ROOT);
        if (!List.of("BUSINESS", "GP", "OTHER").contains(category)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Collection category is invalid");
        }
        String executiveName = clean(request.executiveName());
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        String id = UUID.randomUUID().toString();
        Instant expiresAt = clock.instant().plusSeconds(request.expiresInHours() * 3600L);
        jdbc.update("""
                INSERT INTO collection_links
                    (id, token_hash, title, category, executive_name, created_by, expires_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, id, tokenHash(token), request.title().trim(), category, executiveName,
                actor.id(), Timestamp.from(expiresAt));
        audit.record(actor.id(), "COLLECTION_LINK_CREATED", "collection_link", id);
        return new CollectionResponses.CreatedLink(
                id, request.title().trim(), category, executiveName, token, expiresAt);
    }

    @Transactional(readOnly = true)
    public List<CollectionResponses.Link> links(UserPrincipal actor) {
        requireAdmin(actor);
        return jdbc.query("""
                SELECT l.id, l.title, l.category, l.executive_name, l.expires_at, l.used_at, l.revoked_at,
                       l.created_at, s.id AS submission_id
                FROM collection_links l LEFT JOIN collection_submissions s ON s.link_id = l.id
                ORDER BY l.created_at DESC
                """, (rs, row) -> new CollectionResponses.Link(
                rs.getString("id"), rs.getString("title"), rs.getString("category"), rs.getString("executive_name"),
                instant(rs.getTimestamp("expires_at")), instant(rs.getTimestamp("used_at")),
                instant(rs.getTimestamp("revoked_at")), instant(rs.getTimestamp("created_at")),
                rs.getString("submission_id")
        ));
    }

    @Transactional
    public void revokeLink(String linkId, UserPrincipal actor) {
        requireAdmin(actor);
        Instant now = clock.instant();
        int changed = jdbc.update("""
                UPDATE collection_links SET revoked_at = ?
                WHERE id = ? AND used_at IS NULL AND revoked_at IS NULL AND expires_at > ?
                """, Timestamp.from(now), linkId, Timestamp.from(now));
        if (changed == 0) {
            boolean linkExists = Boolean.TRUE.equals(jdbc.queryForObject(
                    "SELECT EXISTS (SELECT 1 FROM collection_links WHERE id = ?)", Boolean.class, linkId));
            if (!linkExists) throw new ApiException(HttpStatus.NOT_FOUND, "Collection link not found");
            throw new ApiException(HttpStatus.CONFLICT, "Only active, unused collection links can be revoked");
        }
        audit.record(actor.id(), "COLLECTION_LINK_REVOKED", "collection_link", linkId);
    }

    @Transactional(readOnly = true)
    public CollectionResponses.PublicForm publicForm(String token) {
        if (token == null || token.length() < 40 || token.length() > 100) throw unavailable();
        return jdbc.query("""
                SELECT title, category, executive_name, expires_at FROM collection_links
                WHERE token_hash = ? AND used_at IS NULL AND revoked_at IS NULL AND expires_at > ?
                """, (rs, row) -> new CollectionResponses.PublicForm(
                rs.getString("title"), rs.getString("category"), rs.getString("executive_name"),
                instant(rs.getTimestamp("expires_at"))
        ), tokenHash(token), Timestamp.from(clock.instant())).stream().findFirst().orElseThrow(this::unavailable);
    }

    @Transactional
    public CollectionResponses.Submission submit(
            String token,
            CollectionSubmissionRequest request,
            MultipartFile photo
    ) {
        if (token == null || token.length() < 40 || token.length() > 100) throw unavailable();
        LinkAccess link = jdbc.query("""
                SELECT id, title, category, executive_name, expires_at, used_at, revoked_at FROM collection_links
                WHERE token_hash = ? FOR UPDATE
                """, rs -> rs.next() ? new LinkAccess(rs.getString("id"), rs.getString("title"),
                rs.getString("category"), rs.getString("executive_name"), instant(rs.getTimestamp("expires_at")),
                instant(rs.getTimestamp("used_at")), instant(rs.getTimestamp("revoked_at"))) : null,
                tokenHash(token));
        if (link == null || link.usedAt() != null || link.revokedAt() != null
                || !link.expiresAt().isAfter(clock.instant())) throw unavailable();
        Map<String, String> extraFields = cleanExtraFields(request.extraFields());
        String customerName = clean(request.customerName());
        String email = clean(request.email());
        String phone = clean(request.phone());
        String place = clean(request.place());
        String company = clean(request.company());
        String purpose = clean(request.purpose());
        String budget = clean(request.budget());
        String timeline = clean(request.timeline());
        String details = clean(request.details());
        if ("GP".equals(link.category())) {
            if (extraFields.isEmpty()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Fill at least one GP field");
            }
            customerName = firstNonBlank(extraFields.get("sarpanchName"), extraFields.get("gpName"), "GP data");
            phone = limit(extraFields.get("sarpanchMobile"), 40);
            place = limit(joinPlace(extraFields.get("taluka"), extraFields.get("district")), 180);
            company = limit(extraFields.get("gpName"), 180);
        } else if (customerName.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Contact person is required");
        }
        if (photo != null) validatePhoto(photo);
        String id = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO collection_submissions
                    (id, link_id, customer_name, email, phone, place, company, purpose, budget, timeline,
                     details, filled_by, extra_data)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, id, link.id(), limit(customerName, 180), limit(email, 254), limit(phone, 40),
                limit(place, 180), limit(company, 180), limit(purpose, 180), limit(budget, 100),
                limit(timeline, 100), limit(details, 3000),
                limit(firstNonBlank(link.executiveName(), null, "Form link"), 250),
                serializeExtraFields(extraFields));
        jdbc.update("UPDATE collection_links SET used_at = ? WHERE id = ?",
                Timestamp.from(clock.instant()), link.id());
        if (photo != null && !photo.isEmpty()) savePhoto(id, photo);
        return submissionRows("WHERE s.id = ?", id).getFirst();
    }

    @Transactional(readOnly = true)
    public List<CollectionResponses.Submission> submissions(UserPrincipal actor) {
        requireAdmin(actor);
        return submissionRows("ORDER BY s.submitted_at DESC LIMIT 500");
    }

    @Transactional(readOnly = true)
    public CollectionResponses.FileDownload downloadFile(String fileId, UserPrincipal actor) {
        requireAdmin(actor);
        CollectionFile metadata = jdbc.query("""
                SELECT stored_filename, original_filename, content_type
                FROM collection_files WHERE id = ?
                """, rs -> rs.next() ? new CollectionFile(rs.getString("stored_filename"),
                rs.getString("original_filename"), rs.getString("content_type")) : null, fileId);
        if (metadata == null) throw new ApiException(HttpStatus.NOT_FOUND, "Collection photo not found");
        return new CollectionResponses.FileDownload(files.read(metadata.storedName()),
                metadata.originalName(), metadata.contentType());
    }

    private List<CollectionResponses.Submission> submissionRows(String clause, Object... args) {
        return jdbc.query("""
                SELECT s.id, s.link_id, l.title, l.category, s.customer_name, s.email, s.phone,
                       s.place, s.company, s.purpose, s.budget, s.timeline, s.details, s.filled_by,
                       s.extra_data, s.submitted_at
                FROM collection_submissions s JOIN collection_links l ON l.id = s.link_id
                """ + clause, (rs, row) -> new CollectionResponses.Submission(
                rs.getString("id"), rs.getString("link_id"), rs.getString("title"), rs.getString("category"),
                rs.getString("customer_name"), rs.getString("email"), rs.getString("phone"),
                rs.getString("place"), rs.getString("company"), rs.getString("purpose"),
                rs.getString("budget"), rs.getString("timeline"), rs.getString("details"),
                rs.getString("filled_by"), deserializeExtraFields(rs.getString("extra_data")),
                instant(rs.getTimestamp("submitted_at")), collectionFile(rs.getString("id"))
        ), args);
    }

    private CollectionResponses.File collectionFile(String submissionId) {
        return jdbc.query("""
                SELECT id, original_filename, content_type, file_size
                FROM collection_files WHERE submission_id = ?
                """, rs -> rs.next() ? new CollectionResponses.File(rs.getString("id"),
                rs.getString("original_filename"), rs.getString("content_type"),
                rs.getLong("file_size")) : null, submissionId);
    }

    private void savePhoto(String submissionId, MultipartFile photo) {
        PrivateAttachmentStorageService.StoredFile stored = files.store(photo);
        registerRollbackCleanup(stored.storedName());
        jdbc.update("""
                INSERT INTO collection_files (id, submission_id, stored_filename, original_filename, content_type, file_size)
                VALUES (?, ?, ?, ?, ?, ?)
                """, UUID.randomUUID().toString(), submissionId, stored.storedName(), stored.originalName(),
                stored.contentType(), stored.size());
    }

    private void validatePhoto(MultipartFile photo) {
        if (photo.isEmpty()) return;
        String name = photo.getOriginalFilename() == null ? "" : photo.getOriginalFilename().toLowerCase(Locale.ROOT);
        String contentType = photo.getContentType();
        if (!((name.endsWith(".png") && "image/png".equalsIgnoreCase(contentType))
                || ((name.endsWith(".jpg") || name.endsWith(".jpeg")) && "image/jpeg".equalsIgnoreCase(contentType)))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Collection uploads must be PNG or JPEG photos");
        }
    }

    private void registerRollbackCleanup(String storedName) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) {
                    try {
                        files.delete(storedName);
                    } catch (IOException exception) {
                        throw new IllegalStateException("Could not remove a collection photo after rollback", exception);
                    }
                }
            }
        });
    }

    private String tokenHash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }

    private ApiException unavailable() {
        return new ApiException(HttpStatus.NOT_FOUND, "Collection link is unavailable");
    }

    private void requireAdmin(UserPrincipal actor) {
        if (UserRole.valueOf(actor.role()) != UserRole.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Admin access is required for Executive Collection");
        }
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    private Map<String, String> cleanExtraFields(Map<String, String> values) {
        if (values == null || values.isEmpty()) return Map.of();
        if (values.size() > 250) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Too many collection fields");
        }
        Map<String, String> cleaned = new LinkedHashMap<>();
        values.forEach((key, value) -> {
            if (key == null || !key.matches("[A-Za-z0-9]{1,40}")) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Collection field name is invalid");
            }
            String text = clean(value);
            if (!text.isEmpty()) cleaned.put(key, limit(text, 1000));
        });
        String json = serializeExtraFields(cleaned);
        if (json != null && json.getBytes(StandardCharsets.UTF_8).length > 60_000) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Collection details are too large");
        }
        return cleaned;
    }

    private String serializeExtraFields(Map<String, String> fields) {
        if (fields == null || fields.isEmpty()) return null;
        try {
            return objectMapper.writeValueAsString(fields);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Collection details could not be serialized", exception);
        }
    }

    private Map<String, String> deserializeExtraFields(String json) {
        if (json == null || json.isBlank()) return Map.of();
        try {
            return objectMapper.readValue(json, new TypeReference<>() { });
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Stored collection details could not be read", exception);
        }
    }

    private String firstNonBlank(String first, String second, String fallback) {
        if (first != null && !first.isBlank()) return first.trim();
        if (second != null && !second.isBlank()) return second.trim();
        return fallback;
    }

    private String joinPlace(String first, String second) {
        String left = clean(first);
        String right = clean(second);
        return left.isEmpty() ? right : right.isEmpty() ? left : left + ", " + right;
    }

    private String limit(String value, int maximumLength) {
        String cleaned = clean(value);
        return cleaned.length() > maximumLength ? cleaned.substring(0, maximumLength) : cleaned;
    }

    private Instant instant(Timestamp value) {
        return value == null ? null : value.toInstant();
    }

    private record LinkAccess(
            String id, String title, String category, String executiveName,
            Instant expiresAt, Instant usedAt, Instant revokedAt
    ) {
    }

    private record CollectionFile(String storedName, String originalName, String contentType) {
    }
}
