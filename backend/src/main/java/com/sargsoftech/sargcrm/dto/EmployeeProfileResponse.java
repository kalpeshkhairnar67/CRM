package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.UserRole;

import java.time.LocalDate;

public record EmployeeProfileResponse(
        String userId,
        String employeeId,
        String displayName,
        String username,
        String email,
        UserRole role,
        boolean active,
        String phone,
        String department,
        String designation,
        LocalDate joiningDate,
        LocalDate dateOfBirth
) {
}
