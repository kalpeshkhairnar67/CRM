package com.sargsoftech.sargcrm.service;

import com.sargsoftech.sargcrm.dto.LeavePolicyRequest;
import com.sargsoftech.sargcrm.dto.LeavePolicyResponse;
import com.sargsoftech.sargcrm.entity.LeavePolicy;
import com.sargsoftech.sargcrm.repository.LeavePolicyRepository;
import com.sargsoftech.sargcrm.service.AuditService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LeavePolicyService {

    private final LeavePolicyRepository policies;
    private final AuditService auditService;

    public LeavePolicyService(LeavePolicyRepository policies, AuditService auditService) {
        this.policies = policies;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public LeavePolicy getPolicy() {
        return policies.findById(1L).orElseThrow(() -> new IllegalStateException("Leave policy row is missing"));
    }

    @Transactional(readOnly = true)
    public LeavePolicyResponse view() {
        return LeavePolicyResponse.from(getPolicy());
    }

    @Transactional
    public LeavePolicyResponse update(LeavePolicyRequest request, String actorId) {
        LeavePolicy policy = getPolicy();
        policy.update(
                request.paidDaysPerYear(),
                request.sickDaysPerYear(),
                request.sickCertificateAfterDays()
        );
        policies.save(policy);
        auditService.record(actorId, "LEAVE_POLICY_UPDATED", "leave_policy", "1");
        return LeavePolicyResponse.from(policy);
    }
}
