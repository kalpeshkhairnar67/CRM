package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.AttendancePolicy;

import java.time.LocalTime;

public record AttendancePolicyResponse(
        LocalTime workStart,
        LocalTime workEnd,
        int weeklyTargetHours,
        int lateThresholdMinutes,
        int overtimeReviewHours,
        String timezone
) {
    public static AttendancePolicyResponse from(AttendancePolicy policy) {
        return new AttendancePolicyResponse(
                policy.getWorkStart(),
                policy.getWorkEnd(),
                policy.getWeeklyTargetHours(),
                policy.getLateThresholdMinutes(),
                policy.getOvertimeReviewHours(),
                policy.getTimezone()
        );
    }
}
