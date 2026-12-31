package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.NotBlank;

public record HiringStatusRequest(@NotBlank String status) {
}
