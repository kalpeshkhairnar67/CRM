package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.AttendanceCorrectionRequest;
import com.sargsoftech.sargcrm.dto.AttendanceCheckInRequest;
import com.sargsoftech.sargcrm.dto.AttendanceHistoryResponse;
import com.sargsoftech.sargcrm.dto.AttendanceReviewResponse;
import com.sargsoftech.sargcrm.dto.AttendanceSummaryResponse;
import com.sargsoftech.sargcrm.dto.AttendanceTeamMemberResponse;
import com.sargsoftech.sargcrm.entity.AttendanceWorkMode;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.AttendanceService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.ZoneId;
import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendance;

    public AttendanceController(AttendanceService attendance) {
        this.attendance = attendance;
    }

    @PostMapping("/check-in")
    public AttendanceSummaryResponse checkIn(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody(required = false) AttendanceCheckInRequest request
    ) {
        return attendance.checkIn(principal, request == null ? AttendanceWorkMode.WFO : request.workMode());
    }

    @PostMapping("/check-out")
    public AttendanceSummaryResponse checkOut(@AuthenticationPrincipal UserPrincipal principal) {
        return attendance.checkOut(principal);
    }

    @GetMapping("/summary")
    public AttendanceSummaryResponse summary(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekOf
    ) {
        return weekOf == null ? attendance.summary(principal) : attendance.summary(principal, weekOf);
    }

    @GetMapping("/history")
    public List<AttendanceHistoryResponse> history(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return attendance.history(principal, from, to);
    }

    @GetMapping("/team")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<AttendanceTeamMemberResponse> team(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return attendance.team(date);
    }

    @GetMapping(value = "/team/export", produces = "text/csv")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<byte[]> exportTeam(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        StringBuilder csv = new StringBuilder("Employee ID,Name,Role,Status,Check-in (Asia/Kolkata),Work mode,Checked in\n");
        attendance.team(date).forEach(member -> csv
                .append(csvValue(member.employeeId())).append(',')
                .append(csvValue(member.displayName())).append(',')
                .append(csvValue(member.role().name())).append(',')
                .append(csvValue(member.status())).append(',')
                .append(csvValue(member.startedAt() == null
                        ? ""
                        : member.startedAt().atZone(ZoneId.of("Asia/Kolkata")).toLocalDateTime().toString())).append(',')
                .append(csvValue(member.workMode() == null ? "" : member.workMode().name())).append(',')
                .append(member.checkedIn())
                .append('\n'));
        return ResponseEntity.ok()
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename("attendance-" + date + ".csv").build().toString())
                .body(csv.toString().getBytes(StandardCharsets.UTF_8));
    }

    @GetMapping("/reviews")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public List<AttendanceReviewResponse> overtimeReviews() {
        return attendance.overtimeReviews();
    }

    @PutMapping("/{sessionId}/correction")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public AttendanceHistoryResponse correctOvertime(
            @PathVariable String sessionId,
            @Valid @RequestBody AttendanceCorrectionRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return attendance.correctOvertime(sessionId, request, actor);
    }

    private String csvValue(String value) {
        String safe = value == null ? "" : value;
        if (safe.matches("^\\s*[=+\\-@].*")) {
            safe = "'" + safe;
        }
        return "\"" + safe.replace("\"", "\"\"") + "\"";
    }
}
