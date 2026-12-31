package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CompanyAccountRequest(
        @NotBlank @Size(max = 180) String companyName,
        @NotBlank @Size(max = 80) String accountNumber,
        @Size(max = 120) String upiId,
        @NotNull @DecimalMin("0.00") BigDecimal openingBalance
) {
}
