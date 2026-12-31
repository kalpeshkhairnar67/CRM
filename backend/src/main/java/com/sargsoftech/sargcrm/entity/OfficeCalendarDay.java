package com.sargsoftech.sargcrm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "office_calendar_days")
public class OfficeCalendarDay {

    @Id
    @Column(name = "calendar_date", nullable = false)
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    @Column(name = "day_type", length = 24, nullable = false)
    private CalendarDayType dayType;

    @Column(length = 160)
    private String label;

    @Column(name = "created_by", length = 36)
    private String createdBy;

    @Version
    @Column(nullable = false)
    private long version;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected OfficeCalendarDay() {
    }

    public OfficeCalendarDay(LocalDate date, CalendarDayType dayType, String label, String createdBy) {
        this.date = date;
        this.dayType = dayType;
        this.label = label;
        this.createdBy = createdBy;
    }

    public void update(CalendarDayType dayType, String label, String createdBy) {
        this.dayType = dayType;
        this.label = label;
        this.createdBy = createdBy;
    }

    public LocalDate getDate() { return date; }
    public CalendarDayType getDayType() { return dayType; }
    public String getLabel() { return label; }
}
