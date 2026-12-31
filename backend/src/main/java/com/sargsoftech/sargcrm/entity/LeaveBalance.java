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
@Table(name = "leave_balances")
public class LeaveBalance {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserAccount user;

    @Column(name = "leave_year", nullable = false)
    private int leaveYear;

    @Enumerated(EnumType.STRING)
    @Column(name = "leave_type", length = 16, nullable = false)
    private LeaveType leaveType;

    @Column(name = "entitled_days", nullable = false)
    private int entitledDays;

    @Column(name = "used_days", nullable = false)
    private int usedDays;

    @Version
    @Column(nullable = false)
    private long version;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected LeaveBalance() {
    }

    public static LeaveBalance create(UserAccount user, int year, LeaveType type, int entitlement) {
        LeaveBalance balance = new LeaveBalance();
        balance.id = UUID.randomUUID().toString();
        balance.user = user;
        balance.leaveYear = year;
        balance.leaveType = type;
        balance.entitledDays = entitlement;
        balance.usedDays = 0;
        return balance;
    }

    public void updateEntitlement(int entitlement) {
        this.entitledDays = entitlement;
    }

    public void useDays(int days) {
        this.usedDays += days;
    }

    public String getId() { return id; }
    public UserAccount getUser() { return user; }
    public int getLeaveYear() { return leaveYear; }
    public LeaveType getLeaveType() { return leaveType; }
    public int getEntitledDays() { return entitledDays; }
    public int getUsedDays() { return usedDays; }
}
