package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalTime;

public record AttendancePolicyRequest(
        @NotNull LocalTime workStart,
        @NotNull LocalTime workEnd,
        @Min(1) int weeklyTargetHours,
        @Min(0) int lateThresholdMinutes,
        @Min(1) int overtimeReviewHours
) {
}
