package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record LeavePolicyRequest(
        @Min(0) @Max(365) int paidDaysPerYear,
        @Min(0) @Max(365) int sickDaysPerYear,
        @Min(0) @Max(365) int sickCertificateAfterDays
) {
}
