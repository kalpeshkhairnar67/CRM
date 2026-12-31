package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ComplaintRequest(
        @NotBlank @Size(max = 80) String category,
        @NotBlank @Size(max = 180) String subject,
        @NotBlank @Size(max = 3000) String description,
        @NotBlank String urgency,
        boolean anonymous
) {
}
