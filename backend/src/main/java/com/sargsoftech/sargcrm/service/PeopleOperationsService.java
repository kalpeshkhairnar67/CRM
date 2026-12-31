package com.sargsoftech.sargcrm.service;

import com.sargsoftech.sargcrm.dto.ComplaintDecisionRequest;
import com.sargsoftech.sargcrm.dto.ComplaintRequest;
import com.sargsoftech.sargcrm.dto.HiringCandidateRequest;
import com.sargsoftech.sargcrm.dto.HiringStatusRequest;
import com.sargsoftech.sargcrm.dto.OnboardingItemStatusRequest;
import com.sargsoftech.sargcrm.dto.OnboardingRequest;
import com.sargsoftech.sargcrm.dto.PerformanceReviewRequest;
import com.sargsoftech.sargcrm.dto.PeopleOperationsResponses;
import com.sargsoftech.sargcrm.entity.UserRole;
import com.sargsoftech.sargcrm.exception.ApiException;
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
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class PeopleOperationsService {

    private final JdbcTemplate jdbc;
    private final PrivateAttachmentStorageService files;

    public PeopleOperationsService(JdbcTemplate jdbc, PrivateAttachmentStorageService files) {
        this.jdbc = jdbc;
        this.files = files;
    }

    @Transactional
    public PeopleOperationsResponses.Complaint submitComplaint(
            ComplaintRequest request,
            UserPrincipal actor
    ) {
        String urgency = normalized(request.urgency());
        requireValue(urgency, List.of("LOW", "MEDIUM", "HIGH", "URGENT"), "Complaint urgency is invalid");
        String id = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO complaints (id, submitter_id, category, subject, description, urgency, anonymous)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """, id, actor.id(), request.category().trim(), request.subject().trim(),
                request.description().trim(), urgency, request.anonymous());
        return complaintRows("WHERE c.id = ?", actor, id).getFirst();
    }

    @Transactional(readOnly = true)
    public List<PeopleOperationsResponses.Complaint> complaints(UserPrincipal actor) {
        if (isHr(actor)) return complaintRows("ORDER BY c.submitted_at DESC", actor);
        return complaintRows("WHERE c.submitter_id = ? ORDER BY c.submitted_at DESC", actor, actor.id());
    }

    @Transactional
    public PeopleOperationsResponses.Complaint decideComplaint(
            String complaintId,
            ComplaintDecisionRequest request,
            UserPrincipal actor
    ) {
        requireHr(actor);
        String status = normalized(request.status());
        requireValue(status, List.of("OPEN", "IN_REVIEW", "RESOLVED", "CLOSED"), "Complaint status is invalid");
        if (jdbc.update("""
                UPDATE complaints SET status = ?, resolution = ? WHERE id = ?
                """, status, clean(request.resolution()), complaintId) == 0) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Complaint not found");
        }
        return complaintRows("WHERE c.id = ?", actor, complaintId).getFirst();
    }

    @Transactional(readOnly = true)
    public List<PeopleOperationsResponses.Performance> performance(UserPrincipal actor) {
        String scope = switch (role(actor)) {
            case ADMIN, HR -> "";
            case EMPLOYEE -> "AND u.id = ?";
            case PROJECT_MANAGER, TEAM_LEADER -> """
                    AND EXISTS (
                        SELECT 1 FROM project_members pm
                        JOIN projects p ON p.id = pm.project_id
                        WHERE pm.user_id = u.id
                          AND (p.project_manager_id = ? OR p.team_leader_id = ?)
                    )
                    """;
        };
        Object[] args = switch (role(actor)) {
            case ADMIN, HR -> new Object[]{};
            case EMPLOYEE -> new Object[]{actor.id()};
            case PROJECT_MANAGER, TEAM_LEADER -> new Object[]{actor.id(), actor.id()};
        };
        return jdbc.query("""
                SELECT u.id, u.display_name, u.role,
                       COUNT(t.id) AS task_count,
                       COALESCE(SUM(CASE WHEN t.status = 'COMPLETED' THEN 1 ELSE 0 END), 0) AS completed_tasks,
                       COALESCE(SUM(CASE WHEN t.due_date < CURRENT_DATE AND t.status <> 'COMPLETED'
                                          THEN 1 ELSE 0 END), 0) AS delayed_tasks,
                       (SELECT AVG(r.rating) FROM performance_reviews r WHERE r.employee_id = u.id) AS average_rating
                FROM users u
                LEFT JOIN tasks t ON t.assignee_id = u.id
                WHERE u.active = TRUE AND u.role IN ('EMPLOYEE', 'TEAM_LEADER', 'PROJECT_MANAGER')
                """ + scope + """
                GROUP BY u.id, u.display_name, u.role
                ORDER BY u.display_name
                """, (rs, row) -> performanceRow(
                rs.getString("id"), rs.getString("display_name"), rs.getString("role"),
                rs.getLong("task_count"), rs.getLong("completed_tasks"), rs.getLong("delayed_tasks"),
                rs.getBigDecimal("average_rating"), actor
        ), args);
    }

    @Transactional(readOnly = true)
    public PeopleOperationsResponses.Performance performance(String userId, UserPrincipal actor) {
        if (!canViewPerformance(userId, actor)) throw new ApiException(HttpStatus.FORBIDDEN, "You are not authorised to view this performance record");
        return performance(actor).stream().filter(row -> row.userId().equals(userId)).findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Performance record not found"));
    }

    @Transactional
    public PeopleOperationsResponses.Performance addPerformanceReview(
            String userId,
            PerformanceReviewRequest request,
            UserPrincipal actor
    ) {
        if (actor.id().equals(userId) || !canReview(userId, actor)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not authorised to review this employee");
        }
        String reviewId = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO performance_reviews (id, employee_id, reviewer_id, rating, review)
                VALUES (?, ?, ?, ?, ?)
                """, reviewId, userId, actor.id(), request.rating(), request.review().trim());
        return performance(userId, actor);
    }

    @Transactional(readOnly = true)
    public List<PeopleOperationsResponses.Candidate> candidates(UserPrincipal actor) {
        requireHr(actor);
        return candidateRows("ORDER BY c.created_at DESC");
    }

    @Transactional
    public PeopleOperationsResponses.Candidate createCandidate(HiringCandidateRequest request, UserPrincipal actor) {
        requireHr(actor);
        String id = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO hiring_candidates
                    (id, full_name, email, phone, job_title, experience_years, skills, source, created_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, id, request.fullName().trim(), request.email().trim().toLowerCase(Locale.ROOT),
                clean(request.phone()), request.jobTitle().trim(), request.experienceYears(),
                clean(request.skills()), clean(request.source()), actor.id());
        return candidateRows("WHERE c.id = ?", id).getFirst();
    }

    @Transactional
    public PeopleOperationsResponses.Candidate updateCandidateStatus(
            String candidateId,
            HiringStatusRequest request,
            UserPrincipal actor
    ) {
        requireHr(actor);
        String status = normalized(request.status());
        requireValue(status, List.of("NEW", "SCREENING", "INTERVIEW", "SELECTED", "REJECTED"),
                "Candidate status is invalid");
        if (jdbc.update("UPDATE hiring_candidates SET status = ? WHERE id = ?", status, candidateId) == 0) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Hiring candidate not found");
        }
        return candidateRows("WHERE c.id = ?", candidateId).getFirst();
    }

    @Transactional
    public PeopleOperationsResponses.HrFile uploadCandidateFile(
            String candidateId,
            MultipartFile file,
            UserPrincipal actor
    ) {
        requireHr(actor);
        if (!exists("SELECT EXISTS (SELECT 1 FROM hiring_candidates WHERE id = ?)", candidateId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Hiring candidate not found");
        }
        return saveFile(candidateId, null, file, actor);
    }

    @Transactional(readOnly = true)
    public List<PeopleOperationsResponses.HrFile> candidateFiles(String candidateId, UserPrincipal actor) {
        requireHr(actor);
        if (!exists("SELECT EXISTS (SELECT 1 FROM hiring_candidates WHERE id = ?)", candidateId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Hiring candidate not found");
        }
        return hrFiles("WHERE f.candidate_id = ?", candidateId);
    }

    @Transactional
    public PeopleOperationsResponses.Onboarding createOnboarding(OnboardingRequest request, UserPrincipal actor) {
        requireHr(actor);
        if (!exists("SELECT EXISTS (SELECT 1 FROM users WHERE id = ? AND active = TRUE)", request.userId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Active employee not found");
        }
        String roleName = jdbc.queryForObject("SELECT role FROM users WHERE id = ?", String.class, request.userId());
        if (!List.of("EMPLOYEE", "TEAM_LEADER", "PROJECT_MANAGER").contains(roleName)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Onboarding can only be created for employees and delivery leads");
        }
        String id = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO employee_onboardings (id, user_id, start_date, created_by)
                VALUES (?, ?, ?, ?)
                """, id, request.userId(), request.startDate(), actor.id());
        for (String title : request.checklist().stream().map(String::trim).filter(value -> !value.isEmpty()).distinct().toList()) {
            jdbc.update("INSERT INTO onboarding_items (id, onboarding_id, title) VALUES (?, ?, ?)",
                    UUID.randomUUID().toString(), id, title);
        }
        return onboardingRows("WHERE o.id = ?", actor, id).getFirst();
    }

    @Transactional(readOnly = true)
    public List<PeopleOperationsResponses.Onboarding> onboardings(UserPrincipal actor) {
        String clause = isHr(actor)
                ? "ORDER BY o.start_date DESC"
                : "WHERE o.user_id = ? ORDER BY o.start_date DESC";
        return isHr(actor) ? onboardingRows(clause, actor) : onboardingRows(clause, actor, actor.id());
    }

    @Transactional
    public PeopleOperationsResponses.Onboarding updateOnboardingItem(
            String onboardingId,
            String itemId,
            OnboardingItemStatusRequest request,
            UserPrincipal actor
    ) {
        OnboardingAccess record = requireOnboardingAccess(onboardingId, actor);
        if (!isHr(actor) && !record.userId().equals(actor.id())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not authorised to update this onboarding checklist");
        }
        int changed = jdbc.update("""
                UPDATE onboarding_items SET completed = ?, completed_at = ?
                WHERE id = ? AND onboarding_id = ?
                """, request.completed(), request.completed() ? Timestamp.from(Instant.now()) : null,
                itemId, onboardingId);
        if (changed == 0) throw new ApiException(HttpStatus.NOT_FOUND, "Onboarding checklist item not found");
        boolean complete = exists("""
                SELECT EXISTS (SELECT 1 FROM onboarding_items
                WHERE onboarding_id = ? AND completed = FALSE)
                """, onboardingId) == false;
        jdbc.update("UPDATE employee_onboardings SET status = ? WHERE id = ?",
                complete ? "COMPLETED" : "IN_PROGRESS", onboardingId);
        return onboardingRows("WHERE o.id = ?", actor, onboardingId).getFirst();
    }

    @Transactional
    public PeopleOperationsResponses.HrFile uploadOnboardingFile(
            String onboardingId,
            MultipartFile file,
            UserPrincipal actor
    ) {
        requireOnboardingAccess(onboardingId, actor);
        return saveFile(null, onboardingId, file, actor);
    }

    @Transactional(readOnly = true)
    public List<PeopleOperationsResponses.HrFile> onboardingFiles(String onboardingId, UserPrincipal actor) {
        requireOnboardingAccess(onboardingId, actor);
        return hrFiles("WHERE f.onboarding_id = ?", onboardingId);
    }

    @Transactional(readOnly = true)
    public PeopleOperationsResponses.FileDownload downloadHrFile(String fileId, UserPrincipal actor) {
        HrFileMetadata metadata = jdbc.query("""
                SELECT f.candidate_id, f.onboarding_id, f.stored_filename, f.original_filename, f.content_type
                FROM hr_files f WHERE f.id = ?
                """, rs -> rs.next() ? new HrFileMetadata(rs.getString("candidate_id"),
                rs.getString("onboarding_id"), rs.getString("stored_filename"),
                rs.getString("original_filename"), rs.getString("content_type")) : null, fileId);
        if (metadata == null) throw new ApiException(HttpStatus.NOT_FOUND, "HR file not found");
        if (metadata.candidateId() != null) {
            requireHr(actor);
        } else {
            requireOnboardingAccess(metadata.onboardingId(), actor);
        }
        return new PeopleOperationsResponses.FileDownload(
                files.read(metadata.storedFilename()), metadata.originalFilename(), metadata.contentType());
    }

    private List<PeopleOperationsResponses.Complaint> complaintRows(
            String clause,
            UserPrincipal actor,
            Object... args
    ) {
        return jdbc.query("""
                SELECT c.id, c.category, c.subject, c.description, c.urgency, c.anonymous,
                       c.status, c.resolution, c.submitted_at, u.display_name
                FROM complaints c JOIN users u ON u.id = c.submitter_id
                """ + clause, (rs, row) -> new PeopleOperationsResponses.Complaint(
                rs.getString("id"), rs.getString("category"), rs.getString("subject"),
                rs.getString("description"), rs.getString("urgency"), rs.getBoolean("anonymous"),
                rs.getString("status"), rs.getString("resolution"),
                rs.getBoolean("anonymous") ? null : rs.getString("display_name"),
                instant(rs.getTimestamp("submitted_at"))
        ), args);
    }

    private PeopleOperationsResponses.Performance performanceRow(
            String userId, String displayName, String userRole, long taskCount, long completedTasks,
            long delayedTasks, java.math.BigDecimal averageRating, UserPrincipal actor
    ) {
        List<PeopleOperationsResponses.Review> reviews = jdbc.query("""
                SELECT r.id, r.rating, r.review, r.created_at, u.display_name AS reviewer_name
                FROM performance_reviews r JOIN users u ON u.id = r.reviewer_id
                WHERE r.employee_id = ? ORDER BY r.created_at DESC
                """, (rs, row) -> new PeopleOperationsResponses.Review(
                rs.getString("id"), rs.getString("reviewer_name"), rs.getInt("rating"),
                rs.getString("review"), instant(rs.getTimestamp("created_at"))
        ), userId);
        return new PeopleOperationsResponses.Performance(userId, displayName, userRole, taskCount,
                completedTasks, delayedTasks, averageRating, reviews);
    }

    private List<PeopleOperationsResponses.Candidate> candidateRows(String clause, Object... args) {
        return jdbc.query("""
                SELECT c.id, c.full_name, c.email, c.phone, c.job_title, c.experience_years,
                       c.skills, c.source, c.status, c.created_at
                FROM hiring_candidates c
                """ + clause, (rs, row) -> new PeopleOperationsResponses.Candidate(
                rs.getString("id"), rs.getString("full_name"), rs.getString("email"), rs.getString("phone"),
                rs.getString("job_title"), rs.getBigDecimal("experience_years"), rs.getString("skills"),
                rs.getString("source"), rs.getString("status"), instant(rs.getTimestamp("created_at"))
        ), args);
    }

    private List<PeopleOperationsResponses.Onboarding> onboardingRows(
            String clause,
            UserPrincipal actor,
            Object... args
    ) {
        return jdbc.query("""
                SELECT o.id, o.user_id, u.display_name, o.start_date, o.status
                FROM employee_onboardings o JOIN users u ON u.id = o.user_id
                """ + clause, (rs, row) -> {
            String id = rs.getString("id");
            List<PeopleOperationsResponses.OnboardingItem> items = jdbc.query("""
                    SELECT id, title, completed, completed_at
                    FROM onboarding_items WHERE onboarding_id = ? ORDER BY created_at
                    """, (itemRs, itemRow) -> new PeopleOperationsResponses.OnboardingItem(
                    itemRs.getString("id"), itemRs.getString("title"), itemRs.getBoolean("completed"),
                    instant(itemRs.getTimestamp("completed_at"))
            ), id);
            return new PeopleOperationsResponses.Onboarding(id, rs.getString("user_id"),
                    rs.getString("display_name"), rs.getDate("start_date").toLocalDate(),
                    rs.getString("status"), items, hrFiles("WHERE f.onboarding_id = ?", id));
        }, args);
    }

    private List<PeopleOperationsResponses.HrFile> hrFiles(String clause, Object... args) {
        return jdbc.query("""
                SELECT f.id, f.original_filename, f.content_type, f.file_size, u.display_name, f.created_at
                FROM hr_files f JOIN users u ON u.id = f.uploaded_by
                """ + clause + " ORDER BY f.created_at DESC",
                (rs, row) -> new PeopleOperationsResponses.HrFile(
                        rs.getString("id"), rs.getString("original_filename"), rs.getString("content_type"),
                        rs.getLong("file_size"), rs.getString("display_name"),
                        instant(rs.getTimestamp("created_at"))
                ), args);
    }

    private PeopleOperationsResponses.HrFile saveFile(
            String candidateId, String onboardingId, MultipartFile file, UserPrincipal actor
    ) {
        PrivateAttachmentStorageService.StoredFile stored = files.store(file);
        registerRollbackCleanup(stored.storedName());
        String id = UUID.randomUUID().toString();
        jdbc.update("""
                INSERT INTO hr_files
                    (id, candidate_id, onboarding_id, uploaded_by, stored_filename,
                     original_filename, content_type, file_size)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """, id, candidateId, onboardingId, actor.id(), stored.storedName(),
                stored.originalName(), stored.contentType(), stored.size());
        return hrFiles("WHERE f.id = ?", id).getFirst();
    }

    private OnboardingAccess requireOnboardingAccess(String onboardingId, UserPrincipal actor) {
        OnboardingAccess record = jdbc.query("""
                SELECT id, user_id FROM employee_onboardings WHERE id = ?
                """, rs -> rs.next() ? new OnboardingAccess(rs.getString("id"), rs.getString("user_id")) : null,
                onboardingId);
        if (record == null) throw new ApiException(HttpStatus.NOT_FOUND, "Onboarding record not found");
        if (!isHr(actor) && !record.userId().equals(actor.id())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not authorised to access this onboarding record");
        }
        return record;
    }

    private boolean canViewPerformance(String userId, UserPrincipal actor) {
        if (role(actor) == UserRole.ADMIN || role(actor) == UserRole.HR) return activeStaffExists(userId);
        if (role(actor) == UserRole.EMPLOYEE) return actor.id().equals(userId);
        return exists("""
                SELECT EXISTS (
                    SELECT 1 FROM project_members pm
                    JOIN projects p ON p.id = pm.project_id
                    WHERE pm.user_id = ? AND (p.project_manager_id = ? OR p.team_leader_id = ?)
                )
                """, userId, actor.id(), actor.id());
    }

    private boolean canReview(String userId, UserPrincipal actor) {
        if (!activeStaffExists(userId)) return false;
        if (role(actor) == UserRole.ADMIN || role(actor) == UserRole.HR) return activeStaffExists(userId);
        if (role(actor) != UserRole.PROJECT_MANAGER && role(actor) != UserRole.TEAM_LEADER) return false;
        return exists("""
                SELECT EXISTS (
                    SELECT 1 FROM project_members target
                    JOIN projects p ON p.id = target.project_id
                    WHERE target.user_id = ? AND (p.project_manager_id = ? OR p.team_leader_id = ?)
                )
                """, userId, actor.id(), actor.id());
    }

    private boolean activeStaffExists(String userId) {
        return exists("""
                SELECT EXISTS (SELECT 1 FROM users
                WHERE id = ? AND active = TRUE AND role IN ('EMPLOYEE', 'TEAM_LEADER', 'PROJECT_MANAGER'))
                """, userId);
    }

    private void registerRollbackCleanup(String storedName) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) {
                    try {
                        files.delete(storedName);
                    } catch (IOException exception) {
                        throw new IllegalStateException("Could not remove an HR file after rollback", exception);
                    }
                }
            }
        });
    }

    private boolean exists(String query, Object... args) {
        return Boolean.TRUE.equals(jdbc.queryForObject(query, Boolean.class, args));
    }

    private boolean isHr(UserPrincipal actor) {
        return role(actor) == UserRole.ADMIN || role(actor) == UserRole.HR;
    }

    private void requireHr(UserPrincipal actor) {
        if (!isHr(actor)) throw new ApiException(HttpStatus.FORBIDDEN, "HR or Admin access is required");
    }

    private UserRole role(UserPrincipal actor) {
        return UserRole.valueOf(actor.role());
    }

    private String normalized(String value) {
        return value.trim().toUpperCase(Locale.ROOT);
    }

    private void requireValue(String value, List<String> accepted, String message) {
        if (!accepted.contains(value)) throw new ApiException(HttpStatus.BAD_REQUEST, message);
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    private Instant instant(Timestamp value) {
        return value == null ? null : value.toInstant();
    }

    private record OnboardingAccess(String id, String userId) {
    }

    private record HrFileMetadata(String candidateId, String onboardingId, String storedFilename,
                                  String originalFilename, String contentType) {
    }
}
