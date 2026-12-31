package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record TaskCreateRequest(
        @NotBlank String projectId,
        @NotBlank String assigneeId,
        @NotBlank @Size(max = 180) String title,
        @NotBlank String priority,
        LocalDate dueDate,
        @Size(max = 2000) String description
) {
}
