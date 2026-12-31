package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.AttendanceWorkMode;

import java.time.Instant;
import java.util.List;

public record AttendanceSummaryResponse(
        boolean checkedIn,
        Instant startedAt,
        AttendanceWorkMode workMode,
        long regularSecondsToday,
        long regularSecondsThisWeek,
        long overtimeSecondsThisWeek,
        long weeklyTargetSeconds,
        List<AttendanceDayResponse> week
) {
}
