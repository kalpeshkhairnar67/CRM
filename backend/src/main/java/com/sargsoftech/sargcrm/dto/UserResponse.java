package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.UserAccount;
import com.sargsoftech.sargcrm.entity.UserRole;

public record UserResponse(
        String id,
        String employeeId,
        String displayName,
        String username,
        String email,
        UserRole role,
        String department,
        String designation,
        boolean active,
        boolean forcePasswordChange
) {
    public static UserResponse from(UserAccount user) {
        return new UserResponse(
                user.getId(),
                user.getEmployeeId(),
                user.getDisplayName(),
                user.getUsername(),
                user.getEmail(),
                user.getRole(),
                null,
                null,
                user.isActive(),
                user.isForcePasswordChange()
        );
    }
}
