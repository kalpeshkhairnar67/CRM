package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record EmployeeProfileContactRequest(
        @Size(max = 30) String phone,
        @PastOrPresent LocalDate dateOfBirth
) {
}
