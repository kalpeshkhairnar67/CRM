package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.ComplaintDecisionRequest;
import com.sargsoftech.sargcrm.dto.ComplaintRequest;
import com.sargsoftech.sargcrm.dto.HiringCandidateRequest;
import com.sargsoftech.sargcrm.dto.HiringStatusRequest;
import com.sargsoftech.sargcrm.dto.OnboardingItemStatusRequest;
import com.sargsoftech.sargcrm.dto.OnboardingRequest;
import com.sargsoftech.sargcrm.dto.PerformanceReviewRequest;
import com.sargsoftech.sargcrm.dto.PeopleOperationsResponses;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.PeopleOperationsService;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api")
public class PeopleOperationsController {

    private final PeopleOperationsService people;

    public PeopleOperationsController(PeopleOperationsService people) {
        this.people = people;
    }

    @GetMapping("/complaints")
    public List<PeopleOperationsResponses.Complaint> complaints(@AuthenticationPrincipal UserPrincipal actor) {
        return people.complaints(actor);
    }

    @PostMapping("/complaints")
    @ResponseStatus(HttpStatus.CREATED)
    public PeopleOperationsResponses.Complaint submitComplaint(
            @Valid @RequestBody ComplaintRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.submitComplaint(request, actor);
    }

    @PutMapping("/complaints/{complaintId}/decision")
    public PeopleOperationsResponses.Complaint decideComplaint(
            @PathVariable String complaintId,
            @Valid @RequestBody ComplaintDecisionRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.decideComplaint(complaintId, request, actor);
    }

    @GetMapping("/performance")
    public List<PeopleOperationsResponses.Performance> performance(@AuthenticationPrincipal UserPrincipal actor) {
        return people.performance(actor);
    }

    @GetMapping("/performance/{userId}")
    public PeopleOperationsResponses.Performance performance(
            @PathVariable String userId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.performance(userId, actor);
    }

    @PostMapping("/performance/{userId}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public PeopleOperationsResponses.Performance review(
            @PathVariable String userId,
            @Valid @RequestBody PerformanceReviewRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.addPerformanceReview(userId, request, actor);
    }

    @GetMapping("/hiring/candidates")
    public List<PeopleOperationsResponses.Candidate> candidates(@AuthenticationPrincipal UserPrincipal actor) {
        return people.candidates(actor);
    }

    @PostMapping("/hiring/candidates")
    @ResponseStatus(HttpStatus.CREATED)
    public PeopleOperationsResponses.Candidate createCandidate(
            @Valid @RequestBody HiringCandidateRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.createCandidate(request, actor);
    }

    @PutMapping("/hiring/candidates/{candidateId}/status")
    public PeopleOperationsResponses.Candidate candidateStatus(
            @PathVariable String candidateId,
            @Valid @RequestBody HiringStatusRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.updateCandidateStatus(candidateId, request, actor);
    }

    @GetMapping("/hiring/candidates/{candidateId}/files")
    public List<PeopleOperationsResponses.HrFile> candidateFiles(
            @PathVariable String candidateId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.candidateFiles(candidateId, actor);
    }

    @PostMapping(value = "/hiring/candidates/{candidateId}/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PeopleOperationsResponses.HrFile uploadCandidateFile(
            @PathVariable String candidateId,
            @RequestPart("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.uploadCandidateFile(candidateId, file, actor);
    }

    @GetMapping("/onboarding")
    public List<PeopleOperationsResponses.Onboarding> onboardings(@AuthenticationPrincipal UserPrincipal actor) {
        return people.onboardings(actor);
    }

    @PostMapping("/onboarding")
    @ResponseStatus(HttpStatus.CREATED)
    public PeopleOperationsResponses.Onboarding createOnboarding(
            @Valid @RequestBody OnboardingRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.createOnboarding(request, actor);
    }

    @PutMapping("/onboarding/{onboardingId}/items/{itemId}")
    public PeopleOperationsResponses.Onboarding updateOnboardingItem(
            @PathVariable String onboardingId,
            @PathVariable String itemId,
            @RequestBody OnboardingItemStatusRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.updateOnboardingItem(onboardingId, itemId, request, actor);
    }

    @GetMapping("/onboarding/{onboardingId}/files")
    public List<PeopleOperationsResponses.HrFile> onboardingFiles(
            @PathVariable String onboardingId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.onboardingFiles(onboardingId, actor);
    }

    @PostMapping(value = "/onboarding/{onboardingId}/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PeopleOperationsResponses.HrFile uploadOnboardingFile(
            @PathVariable String onboardingId,
            @RequestPart("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return people.uploadOnboardingFile(onboardingId, file, actor);
    }

    @GetMapping("/hr/files/{fileId}")
    public ResponseEntity<byte[]> downloadHrFile(
            @PathVariable String fileId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        PeopleOperationsResponses.FileDownload file = people.downloadHrFile(fileId, actor);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(file.filename()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.noStore())
                .body(file.content());
    }
}
