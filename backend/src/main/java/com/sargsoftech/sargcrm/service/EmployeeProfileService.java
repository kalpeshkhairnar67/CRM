package com.sargsoftech.sargcrm.service;

import com.sargsoftech.sargcrm.dto.EmployeeProfileContactRequest;
import com.sargsoftech.sargcrm.dto.EmployeeProfileFileResponse;
import com.sargsoftech.sargcrm.dto.EmployeeProfileRequest;
import com.sargsoftech.sargcrm.dto.EmployeeProfileResponse;
import com.sargsoftech.sargcrm.entity.UserAccount;
import com.sargsoftech.sargcrm.entity.UserRole;
import com.sargsoftech.sargcrm.exception.ApiException;
import com.sargsoftech.sargcrm.repository.UserAccountRepository;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class EmployeeProfileService {

    private final JdbcTemplate jdbc;
    private final UserAccountRepository users;
    private final PrivateAttachmentStorageService files;
    private final AuditService audit;

    public EmployeeProfileService(
            JdbcTemplate jdbc,
            UserAccountRepository users,
            PrivateAttachmentStorageService files,
            AuditService audit
    ) {
        this.jdbc = jdbc;
        this.users = users;
        this.files = files;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public EmployeeProfileResponse profile(String userId, UserPrincipal actor) {
        UserAccount target = requireProfileAccess(userId, actor);
        ProfileDetails details = jdbc.query("""
                SELECT phone, department, designation, joining_date, date_of_birth
                FROM employee_profiles WHERE user_id = ?
                """, result -> result.next()
                ? new ProfileDetails(
                        result.getString("phone"),
                        result.getString("department"),
                        result.getString("designation"),
                        localDate(result.getDate("joining_date")),
                        localDate(result.getDate("date_of_birth")))
                : new ProfileDetails(null, null, null, null, null), userId);
        return new EmployeeProfileResponse(
                target.getId(),
                target.getEmployeeId(),
                target.getDisplayName(),
                target.getUsername(),
                target.getEmail(),
                target.getRole(),
                target.isActive(),
                details.phone(),
                details.department(),
                details.designation(),
                details.joiningDate(),
                details.dateOfBirth()
        );
    }

    @Transactional
    public EmployeeProfileResponse updateContact(
            String userId,
            EmployeeProfileContactRequest request,
            UserPrincipal actor
    ) {
        if (!actor.id().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You may only update your own contact details");
        }
        UserAccount target = requireProfileAccess(userId, actor);
        jdbc.update("""
                INSERT INTO employee_profiles (user_id, phone, date_of_birth)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE phone = VALUES(phone), date_of_birth = VALUES(date_of_birth)
                """, userId, request.phone(), request.dateOfBirth());
        audit.record(actor.id(), "EMPLOYEE_PROFILE_CONTACT_UPDATED", "employee_profile", userId);
        return profile(target.getId(), actor);
    }

    @Transactional
    public EmployeeProfileResponse updateManagedProfile(
            String userId,
            EmployeeProfileRequest request,
            UserPrincipal actor
    ) {
        UserAccount target = requireManagerAccess(userId, actor);
        jdbc.update("""
                INSERT INTO employee_profiles
                    (user_id, phone, department, designation, joining_date, date_of_birth)
                VALUES (?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    phone = VALUES(phone),
                    department = VALUES(department),
                    designation = VALUES(designation),
                    joining_date = VALUES(joining_date),
                    date_of_birth = VALUES(date_of_birth)
                """, userId, request.phone(), request.department(), request.designation(),
                request.joiningDate(), request.dateOfBirth());
        audit.record(actor.id(), "EMPLOYEE_PROFILE_UPDATED", "employee_profile", userId);
        return profile(target.getId(), actor);
    }

    @Transactional
    public EmployeeProfileFileResponse uploadFile(String userId, MultipartFile file, UserPrincipal actor) {
        requireProfileAccess(userId, actor);
        PrivateAttachmentStorageService.StoredFile stored = files.store(file);
        registerRollbackCleanup(stored.storedName());
        String id = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO employee_profile_files
                    (id, user_id, uploaded_by, stored_filename, original_filename, content_type, file_size)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, id, userId, actor.id(), stored.storedName(), stored.originalName(),
                stored.contentType(), stored.size());
        audit.record(actor.id(), "EMPLOYEE_PROFILE_FILE_UPLOADED", "employee_profile_file", id);
        return profileFile(id).getFirst();
    }

    @Transactional(readOnly = true)
    public List<EmployeeProfileFileResponse> files(String userId, UserPrincipal actor) {
        requireProfileAccess(userId, actor);
        return profileFiles("WHERE f.user_id = ?", userId);
    }

    @Transactional(readOnly = true)
    public ProfileFileDownload downloadFile(String fileId, UserPrincipal actor) {
        FileMetadata metadata = jdbc.query("""
                SELECT f.user_id, f.stored_filename, f.original_filename, f.content_type
                FROM employee_profile_files f WHERE f.id = ?
                """, result -> result.next()
                ? new FileMetadata(result.getString("user_id"), result.getString("stored_filename"),
                        result.getString("original_filename"), result.getString("content_type"))
                : null, fileId);
        if (metadata == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Employee profile file not found");
        }
        requireProfileAccess(metadata.userId(), actor);
        return new ProfileFileDownload(
                files.read(metadata.storedFilename()), metadata.originalFilename(), metadata.contentType());
    }

    private UserAccount requireProfileAccess(String userId, UserPrincipal actor) {
        UserAccount target = users.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found"));
        if (actor.id().equals(target.getId())) {
            return target;
        }
        UserRole actorRole = UserRole.valueOf(actor.role());
        if (actorRole == UserRole.ADMIN
                || (actorRole == UserRole.HR && target.getRole() == UserRole.EMPLOYEE)) {
            return target;
        }
        throw new ApiException(HttpStatus.FORBIDDEN, "You are not authorised to access this employee profile");
    }

    private UserAccount requireManagerAccess(String userId, UserPrincipal actor) {
        UserAccount target = users.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found"));
        UserRole actorRole = UserRole.valueOf(actor.role());
        if (actorRole != UserRole.ADMIN && !(actorRole == UserRole.HR && target.getRole() == UserRole.EMPLOYEE)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only HR or Admin may manage employee profile details");
        }
        return target;
    }

    private List<EmployeeProfileFileResponse> profileFile(String fileId) {
        return profileFiles("WHERE f.id = ?", fileId);
    }

    private List<EmployeeProfileFileResponse> profileFiles(String clause, Object... args) {
        return jdbc.query("""
                SELECT f.id, f.original_filename, f.content_type, f.file_size, u.display_name, f.created_at
                FROM employee_profile_files f
                JOIN users u ON u.id = f.uploaded_by
                """ + clause + " ORDER BY f.created_at DESC",
                (result, row) -> new EmployeeProfileFileResponse(
                        result.getString("id"),
                        result.getString("original_filename"),
                        result.getString("content_type"),
                        result.getLong("file_size"),
                        result.getString("display_name"),
                        instant(result.getTimestamp("created_at"))
                ), args);
    }

    private void registerRollbackCleanup(String storedName) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) {
                    try {
                        files.delete(storedName);
                    } catch (IOException exception) {
                        throw new IllegalStateException("Could not remove profile file after rollback", exception);
                    }
                }
            }
        });
    }

    private LocalDate localDate(java.sql.Date date) {
        return date == null ? null : date.toLocalDate();
    }

    private Instant instant(Timestamp timestamp) {
        return timestamp == null ? null : timestamp.toInstant();
    }

    public record ProfileFileDownload(byte[] content, String filename, String contentType) {
    }

    private record ProfileDetails(
            String phone,
            String department,
            String designation,
            LocalDate joiningDate,
            LocalDate dateOfBirth
    ) {
    }

    private record FileMetadata(String userId, String storedFilename, String originalFilename, String contentType) {
    }
}
