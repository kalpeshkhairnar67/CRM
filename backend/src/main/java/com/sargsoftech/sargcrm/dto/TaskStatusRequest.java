package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.NotBlank;

public record TaskStatusRequest(@NotBlank String status) {
}
