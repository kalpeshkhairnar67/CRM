package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.AttendanceCloseReason;
import com.sargsoftech.sargcrm.entity.AttendanceType;
import com.sargsoftech.sargcrm.entity.AttendanceWorkMode;

import java.time.Instant;

public record AttendanceReviewResponse(
        String id,
        String userId,
        String employeeId,
        String displayName,
        Instant startedAt,
        Instant checkedOutAt,
        AttendanceType type,
        AttendanceWorkMode workMode,
        AttendanceCloseReason closeReason,
        long durationSeconds
) {
}
