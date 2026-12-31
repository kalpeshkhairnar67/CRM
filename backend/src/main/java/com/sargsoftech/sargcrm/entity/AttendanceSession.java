package com.sargsoftech.sargcrm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "attendance_sessions")
public class AttendanceSession {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserAccount user;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "checked_out_at")
    private Instant checkedOutAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "session_type", length = 16, nullable = false)
    private AttendanceType sessionType;

    @Enumerated(EnumType.STRING)
    @Column(name = "work_mode", length = 3, nullable = false)
    private AttendanceWorkMode workMode;

    @Enumerated(EnumType.STRING)
    @Column(name = "close_reason", length = 24)
    private AttendanceCloseReason closeReason;

    @Column(name = "overtime_review_required", nullable = false)
    private boolean overtimeReviewRequired;

    @Column(name = "segment_group_id", length = 36, nullable = false)
    private String segmentGroupId;

    @Version
    @Column(nullable = false)
    private long version;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AttendanceSession() {
    }

    public static AttendanceSession start(UserAccount user, Instant at, AttendanceType type, String segmentGroupId) {
        return start(user, at, type, segmentGroupId, AttendanceWorkMode.WFO);
    }

    public static AttendanceSession start(
            UserAccount user,
            Instant at,
            AttendanceType type,
            String segmentGroupId,
            AttendanceWorkMode workMode
    ) {
        AttendanceSession session = new AttendanceSession();
        session.id = UUID.randomUUID().toString();
        session.user = user;
        session.startedAt = at;
        session.sessionType = type;
        session.segmentGroupId = segmentGroupId == null ? UUID.randomUUID().toString() : segmentGroupId;
        session.workMode = workMode;
        return session;
    }

    public void close(Instant at, AttendanceCloseReason reason, boolean needsReview) {
        if (checkedOutAt != null) {
            return;
        }
        checkedOutAt = at;
        closeReason = reason;
        overtimeReviewRequired = needsReview;
    }

    public void flagOvertimeForReview() {
        overtimeReviewRequired = true;
    }

    public void correctCheckout(Instant at) {
        checkedOutAt = at;
        closeReason = AttendanceCloseReason.ADMIN_CORRECTION;
        overtimeReviewRequired = false;
    }

    public String getId() { return id; }
    public UserAccount getUser() { return user; }
    public Instant getStartedAt() { return startedAt; }
    public Instant getCheckedOutAt() { return checkedOutAt; }
    public AttendanceType getSessionType() { return sessionType; }
    public AttendanceWorkMode getWorkMode() { return workMode; }
    public AttendanceCloseReason getCloseReason() { return closeReason; }
    public boolean isOvertimeReviewRequired() { return overtimeReviewRequired; }
    public String getSegmentGroupId() { return segmentGroupId; }
}
