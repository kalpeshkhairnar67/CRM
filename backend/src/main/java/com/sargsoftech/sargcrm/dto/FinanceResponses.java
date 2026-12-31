package com.sargsoftech.sargcrm.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public final class FinanceResponses {

    private FinanceResponses() {
    }

    public record Account(
            String id, String companyName, String accountNumber, String upiId,
            BigDecimal openingBalance, BigDecimal income, BigDecimal expenses, BigDecimal currentBalance
    ) {
    }

    public record Transaction(
            String id, String accountId, String transactionType, String category, String description,
            String counterparty, BigDecimal amount, String paymentMode, LocalDate transactionDate,
            String createdByName, Instant createdAt
    ) {
    }

    public record Summary(BigDecimal income, BigDecimal expenses, BigDecimal net) {
    }
}
