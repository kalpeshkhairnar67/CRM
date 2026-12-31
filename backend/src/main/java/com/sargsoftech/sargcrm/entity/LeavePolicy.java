package com.sargsoftech.sargcrm.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "leave_policy")
public class LeavePolicy {

    @Id
    private Long id;

    @Column(name = "paid_days_per_year", nullable = false)
    private int paidDaysPerYear;

    @Column(name = "sick_days_per_year", nullable = false)
    private int sickDaysPerYear;

    @Column(name = "sick_certificate_after_days", nullable = false)
    private int sickCertificateAfterDays;

    @Version
    @Column(nullable = false)
    private long version;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected LeavePolicy() {
    }

    public void update(int paidDaysPerYear, int sickDaysPerYear, int sickCertificateAfterDays) {
        this.paidDaysPerYear = paidDaysPerYear;
        this.sickDaysPerYear = sickDaysPerYear;
        this.sickCertificateAfterDays = sickCertificateAfterDays;
    }

    public int getPaidDaysPerYear() { return paidDaysPerYear; }
    public int getSickDaysPerYear() { return sickDaysPerYear; }
    public int getSickCertificateAfterDays() { return sickCertificateAfterDays; }
}
