package com.sargsoftech.sargcrm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.time.LocalTime;

@Entity
@Table(name = "attendance_policy")
public class AttendancePolicy {

    @Id
    private Long id;

    @Column(name = "work_start", nullable = false)
    private LocalTime workStart;

    @Column(name = "work_end", nullable = false)
    private LocalTime workEnd;

    @Column(name = "weekly_target_hours", nullable = false)
    private int weeklyTargetHours;

    @Column(name = "late_threshold_minutes", nullable = false)
    private int lateThresholdMinutes;

    @Column(name = "overtime_review_hours", nullable = false)
    private int overtimeReviewHours;

    @Column(nullable = false, length = 40)
    private String timezone;

    @Version
    @Column(nullable = false)
    private long version;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AttendancePolicy() {
    }

    public void update(LocalTime workStart, LocalTime workEnd, int weeklyTargetHours,
                       int lateThresholdMinutes, int overtimeReviewHours) {
        this.workStart = workStart;
        this.workEnd = workEnd;
        this.weeklyTargetHours = weeklyTargetHours;
        this.lateThresholdMinutes = lateThresholdMinutes;
        this.overtimeReviewHours = overtimeReviewHours;
    }

    public LocalTime getWorkStart() { return workStart; }
    public LocalTime getWorkEnd() { return workEnd; }
    public int getWeeklyTargetHours() { return weeklyTargetHours; }
    public int getLateThresholdMinutes() { return lateThresholdMinutes; }
    public int getOvertimeReviewHours() { return overtimeReviewHours; }
    public String getTimezone() { return timezone; }
}
