package com.sargsoftech.sargcrm.service;

import com.sargsoftech.sargcrm.dto.AttendancePolicyRequest;
import com.sargsoftech.sargcrm.dto.AttendancePolicyResponse;
import com.sargsoftech.sargcrm.entity.AttendancePolicy;
import com.sargsoftech.sargcrm.exception.ApiException;
import com.sargsoftech.sargcrm.repository.AttendancePolicyRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AttendancePolicyService {

    private final AttendancePolicyRepository policies;
    private final AuditService auditService;

    public AttendancePolicyService(AttendancePolicyRepository policies, AuditService auditService) {
        this.policies = policies;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public AttendancePolicy getPolicy() {
        return policies.findById(1L).orElseThrow(() -> new IllegalStateException("Attendance policy row is missing"));
    }

    @Transactional(readOnly = true)
    public AttendancePolicyResponse view() {
        return AttendancePolicyResponse.from(getPolicy());
    }

    @Transactional
    public AttendancePolicyResponse update(AttendancePolicyRequest request, String actorId) {
        if (!request.workStart().isBefore(request.workEnd())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Work start must be earlier than work end");
        }
        AttendancePolicy policy = getPolicy();
        policy.update(
                request.workStart(),
                request.workEnd(),
                request.weeklyTargetHours(),
                request.lateThresholdMinutes(),
                request.overtimeReviewHours()
        );
        policies.save(policy);
        auditService.record(actorId, "ATTENDANCE_POLICY_UPDATED", "attendance_policy", "1");
        return AttendancePolicyResponse.from(policy);
    }
}
