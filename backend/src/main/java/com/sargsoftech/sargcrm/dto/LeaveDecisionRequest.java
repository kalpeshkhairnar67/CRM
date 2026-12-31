package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.LeaveStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LeaveDecisionRequest(
        @NotNull LeaveStatus status,
        @Size(max = 1000) String note
) {
}
