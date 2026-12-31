package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.LeaveType;

public record LeaveBalanceResponse(
        int year,
        LeaveType leaveType,
        int entitledDays,
        int usedDays,
        int pendingDays,
        int availableDays
) {
}
