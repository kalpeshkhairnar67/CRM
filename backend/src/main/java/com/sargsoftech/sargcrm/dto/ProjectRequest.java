package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record ProjectRequest(
        @NotBlank @Size(max = 180) String name,
        @NotBlank @Size(max = 180) String client,
        String projectManagerId,
        String teamLeaderId,
        @NotNull LocalDate startDate,
        LocalDate endDate,
        @NotBlank @Size(max = 2000) String description,
        @NotBlank @Size(max = 8000) String requirements,
        @NotEmpty List<String> memberIds,
        List<String> modules
) {
}
