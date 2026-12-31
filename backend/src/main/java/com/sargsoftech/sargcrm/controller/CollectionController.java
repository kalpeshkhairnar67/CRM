package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.CollectionLinkRequest;
import com.sargsoftech.sargcrm.dto.CollectionResponses;
import com.sargsoftech.sargcrm.dto.CollectionSubmissionRequest;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.CollectionService;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CollectionController {

    private final CollectionService collection;

    public CollectionController(CollectionService collection) {
        this.collection = collection;
    }

    @GetMapping("/collection/links")
    public List<CollectionResponses.Link> links(@AuthenticationPrincipal UserPrincipal actor) {
        return collection.links(actor);
    }

    @PostMapping("/collection/links")
    @ResponseStatus(HttpStatus.CREATED)
    public CollectionResponses.CreatedLink createLink(
            @Valid @RequestBody CollectionLinkRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return collection.createLink(request, actor);
    }

    @DeleteMapping("/collection/links/{linkId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void revokeLink(
            @PathVariable String linkId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        collection.revokeLink(linkId, actor);
    }

    @GetMapping("/collection/submissions")
    public List<CollectionResponses.Submission> submissions(@AuthenticationPrincipal UserPrincipal actor) {
        return collection.submissions(actor);
    }

    @GetMapping("/collection/files/{fileId}")
    public ResponseEntity<byte[]> downloadFile(
            @PathVariable String fileId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        CollectionResponses.FileDownload file = collection.downloadFile(fileId, actor);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(file.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(file.filename()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.noStore())
                .body(file.content());
    }

    @GetMapping("/public/collection/{token}")
    public ResponseEntity<CollectionResponses.PublicForm> publicForm(@PathVariable String token) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(collection.publicForm(token));
    }

    @PostMapping(value = "/public/collection/{token}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CollectionResponses.Submission> submit(
            @PathVariable String token,
            @Valid @RequestPart("submission") CollectionSubmissionRequest request,
            @RequestPart(value = "photo", required = false) MultipartFile photo
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .cacheControl(CacheControl.noStore())
                .body(collection.submit(token, request, photo));
    }
}
