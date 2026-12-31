package com.sargsoftech.sargcrm.dto;

import java.time.Instant;

public record EmployeeProfileFileResponse(
        String id,
        String originalFilename,
        String contentType,
        long fileSize,
        String uploadedByName,
        Instant createdAt
) {
}
