package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record HiringCandidateRequest(
        @NotBlank @Size(max = 180) String fullName,
        @NotBlank @Email @Size(max = 254) String email,
        @Size(max = 30) String phone,
        @NotBlank @Size(max = 180) String jobTitle,
        @NotNull @DecimalMin("0.0") @DecimalMax("80.0") BigDecimal experienceYears,
        @Size(max = 1000) String skills,
        @Size(max = 80) String source
) {
}
