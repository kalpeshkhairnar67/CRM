package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record AttendanceCorrectionRequest(
        @NotNull Instant correctedCheckOutAt,
        @NotBlank @Size(max = 500) String reason
) {
}
