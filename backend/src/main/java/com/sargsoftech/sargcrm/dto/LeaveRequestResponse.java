package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.LeaveStatus;
import com.sargsoftech.sargcrm.entity.LeaveType;
import com.sargsoftech.sargcrm.entity.UserRole;

import java.time.Instant;
import java.time.LocalDate;

public record LeaveRequestResponse(
        String id,
        String applicantId,
        String employeeId,
        String applicantName,
        UserRole applicantRole,
        LeaveType leaveType,
        LocalDate startDate,
        LocalDate endDate,
        int requestedDays,
        String reason,
        LeaveStatus status,
        String decidedByName,
        Instant decidedAt,
        String decisionNote,
        String attachmentId,
        String attachmentName,
        Instant createdAt
) {
}
