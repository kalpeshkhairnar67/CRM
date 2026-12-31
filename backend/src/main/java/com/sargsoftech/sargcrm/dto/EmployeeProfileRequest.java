package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record EmployeeProfileRequest(
        @Size(max = 30) String phone,
        @Size(max = 100) String department,
        @Size(max = 120) String designation,
        LocalDate joiningDate,
        @PastOrPresent LocalDate dateOfBirth
) {
}
