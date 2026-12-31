package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.LeaveApplicationRequest;
import com.sargsoftech.sargcrm.dto.LeaveBalanceResponse;
import com.sargsoftech.sargcrm.dto.LeaveDecisionRequest;
import com.sargsoftech.sargcrm.dto.LeaveRequestResponse;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.LeaveService;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@RestController
@RequestMapping("/api/leave")
public class LeaveController {

    private final LeaveService leave;
    private final Clock clock;

    public LeaveController(LeaveService leave, Clock clock) {
        this.leave = leave;
        this.clock = clock;
    }

    @GetMapping("/balances")
    public List<LeaveBalanceResponse> balances(
            @AuthenticationPrincipal UserPrincipal actor,
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) Integer year
    ) {
        int leaveYear = year == null ? LocalDate.now(clock.withZone(ZoneId.of("Asia/Kolkata"))).getYear() : year;
        return leave.balances(actor, userId, leaveYear);
    }

    @GetMapping("/requests")
    public List<LeaveRequestResponse> list(@AuthenticationPrincipal UserPrincipal actor) {
        return leave.list(actor);
    }

    @PostMapping(value = "/requests", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<LeaveRequestResponse> apply(
            @Valid @RequestPart("request") LeaveApplicationRequest request,
            @RequestPart(value = "medicalCertificate", required = false) MultipartFile medicalCertificate,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(leave.apply(request, medicalCertificate, actor));
    }

    @PutMapping("/requests/{requestId}/decision")
    public LeaveRequestResponse decide(
            @PathVariable String requestId,
            @Valid @RequestBody LeaveDecisionRequest decision,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return leave.decide(requestId, decision, actor);
    }

    @GetMapping("/attachments/{attachmentId}")
    public ResponseEntity<byte[]> download(
            @PathVariable String attachmentId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        LeaveService.AttachmentDownload download = leave.downloadAttachment(attachmentId, actor);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(download.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(download.filename()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.noStore())
                .body(download.content());
    }
}
