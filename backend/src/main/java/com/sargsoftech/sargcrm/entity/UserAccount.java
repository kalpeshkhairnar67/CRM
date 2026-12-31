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
import java.util.UUID;

@Entity
@Table(name = "users")
public class UserAccount {

    @Id
    @Column(length = 36, nullable = false)
    private String id;

    @Column(name = "employee_id", length = 50, nullable = false, unique = true)
    private String employeeId;

    @Column(length = 80, nullable = false, unique = true)
    private String username;

    @Column(length = 254, nullable = false, unique = true)
    private String email;

    @Column(name = "display_name", length = 160, nullable = false)
    private String displayName;

    @Column(name = "password_hash", length = 100, nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(length = 30, nullable = false)
    private UserRole role;

    @Column(nullable = false)
    private boolean active;

    @Column(name = "force_password_change", nullable = false)
    private boolean forcePasswordChange;

    @Column(name = "session_version", nullable = false)
    private int sessionVersion;

    @Version
    @Column(nullable = false)
    private long version;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected UserAccount() {
    }

    public static UserAccount create(String employeeId, String username, String email, String displayName,
                                     String passwordHash, UserRole role, boolean forcePasswordChange) {
        UserAccount user = new UserAccount();
        user.id = UUID.randomUUID().toString();
        user.employeeId = employeeId;
        user.username = username;
        user.email = email;
        user.displayName = displayName;
        user.passwordHash = passwordHash;
        user.role = role;
        user.active = true;
        user.forcePasswordChange = forcePasswordChange;
        user.sessionVersion = 0;
        return user;
    }

    public void updateProfile(String employeeId, String username, String email, String displayName, UserRole role, boolean active) {
        this.employeeId = employeeId;
        this.username = username;
        this.email = email;
        this.displayName = displayName;
        this.role = role;
        this.active = active;
    }

    public void replacePassword(String passwordHash, boolean forcePasswordChange) {
        this.passwordHash = passwordHash;
        this.forcePasswordChange = forcePasswordChange;
        this.sessionVersion++;
    }

    public void invalidateSessions() {
        this.sessionVersion++;
    }

    public String getId() { return id; }
    public String getEmployeeId() { return employeeId; }
    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public String getDisplayName() { return displayName; }
    public String getPasswordHash() { return passwordHash; }
    public UserRole getRole() { return role; }
    public boolean isActive() { return active; }
    public boolean isForcePasswordChange() { return forcePasswordChange; }
    public int getSessionVersion() { return sessionVersion; }
}
