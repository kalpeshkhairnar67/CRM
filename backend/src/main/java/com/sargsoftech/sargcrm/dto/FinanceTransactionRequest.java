package com.sargsoftech.sargcrm.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record FinanceTransactionRequest(
        @NotBlank String transactionType,
        @NotBlank @Size(max = 100) String category,
        @Size(max = 500) String description,
        @Size(max = 180) String counterparty,
        @NotNull @DecimalMin(value = "0.01") BigDecimal amount,
        @NotBlank @Size(max = 40) String paymentMode,
        @NotNull LocalDate transactionDate
) {
}
