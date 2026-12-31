package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.LeavePolicyRequest;
import com.sargsoftech.sargcrm.dto.LeavePolicyResponse;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.LeavePolicyService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/leave/policy")
public class LeavePolicyController {

    private final LeavePolicyService policies;

    public LeavePolicyController(LeavePolicyService policies) {
        this.policies = policies;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public LeavePolicyResponse view() {
        return policies.view();
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public LeavePolicyResponse update(
            @Valid @RequestBody LeavePolicyRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return policies.update(request, actor.id());
    }
}
