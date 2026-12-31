package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.AttendancePolicyRequest;
import com.sargsoftech.sargcrm.dto.AttendancePolicyResponse;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.AttendancePolicyService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/attendance/policy")
public class AttendancePolicyController {

    private final AttendancePolicyService policies;

    public AttendancePolicyController(AttendancePolicyService policies) {
        this.policies = policies;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public AttendancePolicyResponse view() {
        return policies.view();
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public AttendancePolicyResponse update(
            @Valid @RequestBody AttendancePolicyRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return policies.update(request, actor.id());
    }
}
