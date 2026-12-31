package com.sargsoftech.sargcrm.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class PeopleOperationsResponses {

    private PeopleOperationsResponses() {
    }

    public record Complaint(
            String id, String category, String subject, String description, String urgency,
            boolean anonymous, String status, String resolution, String submitterName, Instant submittedAt
    ) {
    }

    public record Review(String id, String reviewerName, int rating, String review, Instant createdAt) {
    }

    public record Performance(
            String userId, String displayName, String role, long taskCount, long completedTasks,
            long delayedTasks, BigDecimal averageRating, List<Review> reviews
    ) {
    }

    public record Candidate(
            String id, String fullName, String email, String phone, String jobTitle, BigDecimal experienceYears,
            String skills, String source, String status, Instant createdAt
    ) {
    }

    public record OnboardingItem(String id, String title, boolean completed, Instant completedAt) {
    }

    public record Onboarding(
            String id, String userId, String displayName, LocalDate startDate, String status,
            List<OnboardingItem> items, List<HrFile> files
    ) {
    }

    public record HrFile(
            String id, String originalFilename, String contentType, long fileSize, String uploadedByName,
            Instant createdAt
    ) {
    }

    public record FileDownload(byte[] content, String filename, String contentType) {
    }
}
