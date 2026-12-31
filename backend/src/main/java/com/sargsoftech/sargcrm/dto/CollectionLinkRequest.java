package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CollectionLinkRequest(
        @NotBlank @Size(max = 180) String title,
        @NotBlank String category,
        @NotNull @Min(1) @Max(720) Integer expiresInHours,
        @Size(max = 250) String executiveName
) {
    public CollectionLinkRequest(String title, String category, Integer expiresInHours) {
        this(title, category, expiresInHours, null);
    }
}
