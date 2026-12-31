package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.AttendanceWorkMode;
import com.sargsoftech.sargcrm.entity.UserRole;

import java.time.Instant;

public record AttendanceTeamMemberResponse(
        String userId,
        String employeeId,
        String displayName,
        UserRole role,
        String status,
        Instant startedAt,
        boolean checkedIn,
        AttendanceWorkMode workMode
) {
}
