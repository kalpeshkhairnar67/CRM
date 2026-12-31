package com.sargsoftech.sargcrm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "leave_attachments")
public class LeaveAttachment {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "request_id", nullable = false)
    private LeaveRequest request;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "uploaded_by", nullable = false)
    private UserAccount uploadedBy;

    @Column(name = "stored_filename", length = 100, nullable = false)
    private String storedFilename;

    @Column(name = "original_filename", length = 255, nullable = false)
    private String originalFilename;

    @Column(name = "content_type", length = 100, nullable = false)
    private String contentType;

    @Column(name = "file_size", nullable = false)
    private long fileSize;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected LeaveAttachment() {
    }

    public static LeaveAttachment create(LeaveRequest request, UserAccount uploader, String storedFilename,
                                         String originalFilename, String contentType, long fileSize) {
        LeaveAttachment attachment = new LeaveAttachment();
        attachment.id = UUID.randomUUID().toString();
        attachment.request = request;
        attachment.uploadedBy = uploader;
        attachment.storedFilename = storedFilename;
        attachment.originalFilename = originalFilename;
        attachment.contentType = contentType;
        attachment.fileSize = fileSize;
        return attachment;
    }

    public String getId() { return id; }
    public LeaveRequest getRequest() { return request; }
    public String getStoredFilename() { return storedFilename; }
    public String getOriginalFilename() { return originalFilename; }
    public String getContentType() { return contentType; }
    public long getFileSize() { return fileSize; }
}
