package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.dto.CommunicationResponses;
import com.sargsoftech.sargcrm.dto.FeedUpdateRequest;
import com.sargsoftech.sargcrm.dto.PrivateConversationRequest;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.CommunicationService;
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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CommunicationController {

    private final CommunicationService communication;

    public CommunicationController(CommunicationService communication) {
        this.communication = communication;
    }

    @GetMapping("/messages/conversations")
    public List<CommunicationResponses.Conversation> conversations(@AuthenticationPrincipal UserPrincipal actor) {
        return communication.conversations(actor);
    }

    @GetMapping("/messages/directory")
    public List<CommunicationResponses.DirectoryUser> directory(@AuthenticationPrincipal UserPrincipal actor) {
        return communication.directory(actor);
    }

    @PostMapping("/messages/conversations")
    @ResponseStatus(HttpStatus.CREATED)
    public CommunicationResponses.Conversation openPrivate(
            @Valid @RequestBody PrivateConversationRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return communication.openPrivate(request.recipientId(), actor);
    }

    @GetMapping("/messages/conversations/{conversationId}")
    public List<CommunicationResponses.Message> messages(
            @PathVariable String conversationId,
            @RequestParam(required = false) String before,
            @RequestParam(required = false) Integer limit,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return communication.messages(conversationId, actor, before, limit);
    }

    @PostMapping("/messages/conversations/{conversationId}")
    @ResponseStatus(HttpStatus.CREATED)
    public CommunicationResponses.Message send(
            @PathVariable String conversationId,
            @RequestPart("body") String body,
            @RequestPart(value = "attachment", required = false) MultipartFile attachment,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return communication.sendMessage(conversationId, body, attachment, actor);
    }

    @GetMapping("/messages/attachments/{attachmentId}")
    public ResponseEntity<byte[]> download(
            @PathVariable String attachmentId,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        CommunicationService.AttachmentDownload download = communication.downloadAttachment(attachmentId, actor);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(download.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(download.filename()).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.noStore())
                .body(download.content());
    }

    @PutMapping("/messages/{messageId}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markRead(@PathVariable String messageId, @AuthenticationPrincipal UserPrincipal actor) {
        communication.markRead(messageId, actor);
    }

    @GetMapping("/notifications")
    public List<CommunicationResponses.Notification> notifications(@AuthenticationPrincipal UserPrincipal actor) {
        return communication.notifications(actor);
    }

    @GetMapping("/notifications/unread-count")
    public CommunicationResponses.UnreadCounts unreadCounts(@AuthenticationPrincipal UserPrincipal actor) {
        return communication.unreadCounts(actor);
    }

    @PutMapping("/notifications/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markNotificationRead(@PathVariable String id, @AuthenticationPrincipal UserPrincipal actor) {
        communication.markNotificationRead(id, actor);
    }

    @PutMapping("/notifications/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllNotificationsRead(@AuthenticationPrincipal UserPrincipal actor) {
        communication.markAllNotificationsRead(actor);
    }

    @GetMapping("/feed")
    public List<CommunicationResponses.FeedUpdate> feed() {
        return communication.feed();
    }

    @PostMapping("/feed")
    @ResponseStatus(HttpStatus.CREATED)
    public CommunicationResponses.FeedUpdate createFeed(
            @Valid @RequestBody FeedUpdateRequest request,
            @AuthenticationPrincipal UserPrincipal actor
    ) {
        return communication.createFeed(request, actor);
    }

    @DeleteMapping("/feed/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteFeed(@PathVariable String id, @AuthenticationPrincipal UserPrincipal actor) {
        communication.deleteFeed(id, actor);
    }
}
