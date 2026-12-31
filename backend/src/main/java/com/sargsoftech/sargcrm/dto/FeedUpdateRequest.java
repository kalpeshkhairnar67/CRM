package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record FeedUpdateRequest(
        @NotBlank @Size(max = 180) String title,
        @NotNull LocalDateTime startsAt,
        @NotBlank @Size(max = 180) String place,
        @NotBlank @Size(max = 2000) String description
) {
}
