package com.sargsoftech.sargcrm.dto;

import java.time.Instant;
import java.util.Map;

public final class CollectionResponses {

    private CollectionResponses() {
    }

    public record Link(
            String id, String title, String category, String executiveName, Instant expiresAt, Instant usedAt, Instant revokedAt,
            Instant createdAt, String submissionId
    ) {
    }

    public record CreatedLink(
            String id, String title, String category, String executiveName, String token, Instant expiresAt
    ) {
    }

    public record PublicForm(String title, String category, String executiveName, Instant expiresAt) {
    }

    public record File(String id, String originalFilename, String contentType, long fileSize) {
    }

    public record Submission(
            String id, String linkId, String linkTitle, String category, String customerName,
            String email, String phone, String place, String company, String purpose, String budget,
            String timeline, String details, String filledBy, Map<String, String> extraFields,
            Instant submittedAt, File file
    ) {
    }

    public record FileDownload(byte[] content, String filename, String contentType) {
    }
}
