package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.NotBlank;

public record ProjectModuleStatusRequest(@NotBlank String status) {
}
