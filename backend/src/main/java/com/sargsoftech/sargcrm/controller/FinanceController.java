package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.CompanyAccountRequest;
import com.sargsoftech.sargcrm.dto.FinanceResponses;
import com.sargsoftech.sargcrm.dto.FinanceTransactionRequest;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.FinanceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/finance")
public class FinanceController {

    private final FinanceService finance;

    public FinanceController(FinanceService finance) {
        this.finance = finance;
    }

    @GetMapping("/accounts")
    public List<FinanceResponses.Account> accounts(@AuthenticationPrincipal UserPrincipal actor) {
        return finance.accounts(actor);
    }

    @PostMapping("/accounts")
    @ResponseStatus(HttpStatus.CREATED)
    public FinanceResponses.Account createAccount(
            @Valid @RequestBody CompanyAccountRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return finance.createAccount(request, actor);
    }

    @GetMapping("/accounts/{accountId}/transactions")
    public List<FinanceResponses.Transaction> transactions(
            @PathVariable String accountId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return finance.transactions(accountId, actor);
    }

    @PostMapping("/accounts/{accountId}/transactions")
    @ResponseStatus(HttpStatus.CREATED)
    public FinanceResponses.Transaction addTransaction(
            @PathVariable String accountId,
            @Valid @RequestBody FinanceTransactionRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return finance.addTransaction(accountId, request, actor);
    }

    @GetMapping("/summary")
    public FinanceResponses.Summary summary(
            @RequestParam(required = false) LocalDate from,
            @RequestParam(required = false) LocalDate to,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return finance.summary(from, to, actor);
    }
}
