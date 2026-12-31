package com.sargsoftech.sargcrm.dto;

public record WorkforceSummaryResponse(
        long total,
        long present,
        long absent,
        long onProject,
        long pendingApprovals
) {
}
