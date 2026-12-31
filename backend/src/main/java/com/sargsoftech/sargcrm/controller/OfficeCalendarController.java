package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.CalendarDayRequest;
import com.sargsoftech.sargcrm.dto.CalendarDayResponse;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.OfficeCalendarService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/calendar")
public class OfficeCalendarController {

    private final OfficeCalendarService calendar;

    public OfficeCalendarController(OfficeCalendarService calendar) {
        this.calendar = calendar;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<CalendarDayResponse> month(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM") YearMonth month
    ) {
        return calendar.month(month);
    }

    @PutMapping("/{date}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public CalendarDayResponse setDay(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @Valid @RequestBody CalendarDayRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return calendar.setDay(date, request, actor.id());
    }

    @DeleteMapping("/{date}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<Void> removeOverride(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        calendar.removeOverride(date, actor.id());
        return ResponseEntity.noContent().build();
    }
}
