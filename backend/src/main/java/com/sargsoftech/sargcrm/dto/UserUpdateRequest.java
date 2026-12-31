package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UserUpdateRequest(
        @NotBlank @Size(max = 50) String employeeId,
        @NotBlank @Size(min = 3, max = 80) String username,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(max = 160) String displayName,
        @NotNull UserRole role,
        boolean active
) {
}
