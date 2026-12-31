package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.LeavePolicy;

public record LeavePolicyResponse(
        int paidDaysPerYear,
        int sickDaysPerYear,
        int sickCertificateAfterDays
) {
    public static LeavePolicyResponse from(LeavePolicy policy) {
        return new LeavePolicyResponse(
                policy.getPaidDaysPerYear(),
                policy.getSickDaysPerYear(),
                policy.getSickCertificateAfterDays()
        );
    }
}
