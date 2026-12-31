package com.sargsoftech.sargcrm.service;

import com.sargsoftech.sargcrm.dto.CompanyAccountRequest;
import com.sargsoftech.sargcrm.dto.FinanceResponses;
import com.sargsoftech.sargcrm.dto.FinanceTransactionRequest;
import com.sargsoftech.sargcrm.entity.UserRole;
import com.sargsoftech.sargcrm.exception.ApiException;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class FinanceService {

    private final JdbcTemplate jdbc;
    private final AuditService audit;
    private final Clock clock;

    public FinanceService(JdbcTemplate jdbc, AuditService audit, Clock clock) {
        this.jdbc = jdbc;
        this.audit = audit;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<FinanceResponses.Account> accounts(UserPrincipal actor) {
        requireAdmin(actor);
        return accountRows("", "ORDER BY a.company_name");
    }

    @Transactional
    public FinanceResponses.Account createAccount(CompanyAccountRequest request, UserPrincipal actor) {
        requireAdmin(actor);
        String id = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO company_accounts (id, company_name, account_number, upi_id, opening_balance, created_by)
                VALUES (?, ?, ?, ?, ?, ?)
                """, id, request.companyName().trim(), request.accountNumber().trim(),
                clean(request.upiId()), request.openingBalance(), actor.id());
        audit.record(actor.id(), "FINANCE_ACCOUNT_CREATED", "company_account", id);
        return accountRows("WHERE a.id = ?", "", id).getFirst();
    }

    @Transactional(readOnly = true)
    public List<FinanceResponses.Transaction> transactions(String accountId, UserPrincipal actor) {
        requireAdmin(actor);
        requireAccount(accountId);
        return transactionRows("""
                WHERE t.account_id = ? ORDER BY t.transaction_date DESC, t.created_at DESC LIMIT 500
                """, accountId);
    }

    @Transactional
    public FinanceResponses.Transaction addTransaction(
            String accountId,
            FinanceTransactionRequest request,
            UserPrincipal actor
    ) {
        requireAdmin(actor);
        requireAccount(accountId);
        String type = request.transactionType().trim().toUpperCase(Locale.ROOT);
        if (!List.of("INCOME", "EXPENSE").contains(type)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Transaction type must be INCOME or EXPENSE");
        }
        String id = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO finance_transactions
                    (id, account_id, transaction_type, category, description, counterparty,
                     amount, payment_mode, transaction_date, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, id, accountId, type, request.category().trim(), clean(request.description()),
                clean(request.counterparty()), request.amount(), request.paymentMode().trim(),
                request.transactionDate(), actor.id());
        audit.record(actor.id(), "FINANCE_TRANSACTION_CREATED", "finance_transaction", id);
        return transactionRows("WHERE t.id = ?", id).getFirst();
    }

    @Transactional(readOnly = true)
    public FinanceResponses.Summary summary(LocalDate from, LocalDate to, UserPrincipal actor) {
        requireAdmin(actor);
        LocalDate end = to == null ? LocalDate.now(clock) : to;
        LocalDate start = from == null ? end.withDayOfMonth(1) : from;
        if (start.isAfter(end)) throw new ApiException(HttpStatus.BAD_REQUEST, "Start date must not be after end date");
        if (start.plusYears(2).isBefore(end)) throw new ApiException(HttpStatus.BAD_REQUEST, "Finance summary range cannot exceed two years");
        FinanceResponses.Summary totals = jdbc.query("""
                SELECT COALESCE(SUM(CASE WHEN transaction_type = 'INCOME' THEN amount ELSE 0 END), 0) AS income,
                       COALESCE(SUM(CASE WHEN transaction_type = 'EXPENSE' THEN amount ELSE 0 END), 0) AS expenses
                FROM finance_transactions WHERE transaction_date BETWEEN ? AND ?
                """, rs -> {
            rs.next();
            BigDecimal income = rs.getBigDecimal("income");
            BigDecimal expenses = rs.getBigDecimal("expenses");
            return new FinanceResponses.Summary(income, expenses, income.subtract(expenses));
        }, start, end);
        return totals;
    }

    private List<FinanceResponses.Account> accountRows(String whereClause, String orderClause, Object... args) {
        return jdbc.query("""
                SELECT a.id, a.company_name, a.account_number, a.upi_id, a.opening_balance,
                       COALESCE(SUM(CASE WHEN t.transaction_type = 'INCOME' THEN t.amount ELSE 0 END), 0) AS income,
                       COALESCE(SUM(CASE WHEN t.transaction_type = 'EXPENSE' THEN t.amount ELSE 0 END), 0) AS expenses
                FROM company_accounts a
                LEFT JOIN finance_transactions t ON t.account_id = a.id
                """ + whereClause + """
                GROUP BY a.id, a.company_name, a.account_number, a.upi_id, a.opening_balance
                """ + orderClause, (rs, row) -> {
            BigDecimal opening = rs.getBigDecimal("opening_balance");
            BigDecimal income = rs.getBigDecimal("income");
            BigDecimal expenses = rs.getBigDecimal("expenses");
            return new FinanceResponses.Account(rs.getString("id"), rs.getString("company_name"),
                    rs.getString("account_number"), rs.getString("upi_id"), opening, income, expenses,
                    opening.add(income).subtract(expenses));
        }, args);
    }

    private List<FinanceResponses.Transaction> transactionRows(String clause, Object... args) {
        return jdbc.query("""
                SELECT t.id, t.account_id, t.transaction_type, t.category, t.description,
                       t.counterparty, t.amount, t.payment_mode, t.transaction_date,
                       u.display_name, t.created_at
                FROM finance_transactions t JOIN users u ON u.id = t.created_by
                """ + clause, (rs, row) -> new FinanceResponses.Transaction(
                rs.getString("id"), rs.getString("account_id"), rs.getString("transaction_type"),
                rs.getString("category"), rs.getString("description"), rs.getString("counterparty"),
                rs.getBigDecimal("amount"), rs.getString("payment_mode"),
                rs.getDate("transaction_date").toLocalDate(), rs.getString("display_name"),
                instant(rs.getTimestamp("created_at"))
        ), args);
    }

    private void requireAccount(String accountId) {
        if (!exists("SELECT EXISTS (SELECT 1 FROM company_accounts WHERE id = ?)", accountId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Company account not found");
        }
    }

    private boolean exists(String query, Object... args) {
        return Boolean.TRUE.equals(jdbc.queryForObject(query, Boolean.class, args));
    }

    private void requireAdmin(UserPrincipal actor) {
        if (UserRole.valueOf(actor.role()) != UserRole.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Admin access is required for company finance");
        }
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    private java.time.Instant instant(Timestamp value) {
        return value == null ? null : value.toInstant();
    }
}
