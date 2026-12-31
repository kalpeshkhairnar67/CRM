package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.EmployeeProfileContactRequest;
import com.sargsoftech.sargcrm.dto.EmployeeProfileFileResponse;
import com.sargsoftech.sargcrm.dto.EmployeeProfileRequest;
import com.sargsoftech.sargcrm.dto.EmployeeProfileResponse;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.EmployeeProfileService;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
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
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/profiles")
public class EmployeeProfileController {

    private final EmployeeProfileService profiles;

    public EmployeeProfileController(EmployeeProfileService profiles) {
        this.profiles = profiles;
    }

    @GetMapping("/{userId}")
    public EmployeeProfileResponse profile(
            @PathVariable String userId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return profiles.profile(userId, actor);
    }

    @PutMapping("/{userId}/contact")
    public EmployeeProfileResponse updateContact(
            @PathVariable String userId,
            @Valid @RequestBody EmployeeProfileContactRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return profiles.updateContact(userId, request, actor);
    }

    @PutMapping("/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public EmployeeProfileResponse updateManagedProfile(
            @PathVariable String userId,
            @Valid @RequestBody EmployeeProfileRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return profiles.updateManagedProfile(userId, request, actor);
    }

    @GetMapping("/{userId}/files")
    public List<EmployeeProfileFileResponse> files(
            @PathVariable String userId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return profiles.files(userId, actor);
    }

    @PostMapping(value = "/{userId}/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public EmployeeProfileFileResponse uploadFile(
            @PathVariable String userId,
            @RequestPart("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return profiles.uploadFile(userId, file, actor);
    }

    @GetMapping("/files/{fileId}")
    public ResponseEntity<byte[]> downloadFile(
            @PathVariable String fileId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        EmployeeProfileService.ProfileFileDownload file = profiles.downloadFile(fileId, actor);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(file.filename()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.noStore())
                .body(file.content());
    }
}
