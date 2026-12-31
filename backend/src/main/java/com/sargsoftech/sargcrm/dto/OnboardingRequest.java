package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record OnboardingRequest(
        @NotBlank String userId,
        @NotNull LocalDate startDate,
        @NotEmpty @Size(max = 30) List<@NotBlank @Size(max = 180) String> checklist
) {
}
