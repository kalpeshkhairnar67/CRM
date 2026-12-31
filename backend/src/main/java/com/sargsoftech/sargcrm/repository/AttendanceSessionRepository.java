package com.sargsoftech.sargcrm.repository;

import com.sargsoftech.sargcrm.entity.AttendanceSession;
import com.sargsoftech.sargcrm.entity.AttendanceType;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface AttendanceSessionRepository extends JpaRepository<AttendanceSession, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select session from AttendanceSession session where session.user.id = :userId and session.checkedOutAt is null")
    Optional<AttendanceSession> findOpenForUser(@Param("userId") String userId);

    Optional<AttendanceSession> findByUser_IdAndCheckedOutAtIsNull(String userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select session from AttendanceSession session where session.id = :sessionId")
    Optional<AttendanceSession> findByIdForUpdate(@Param("sessionId") String sessionId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select session from AttendanceSession session where session.sessionType = :type and session.checkedOutAt is null")
    List<AttendanceSession> findAllOpenForUpdate(@Param("type") AttendanceType type);

    List<AttendanceSession> findAllByUser_IdAndStartedAtGreaterThanEqualAndStartedAtLessThanOrderByStartedAtAsc(
            String userId, Instant start, Instant end);

    List<AttendanceSession> findAllByStartedAtGreaterThanEqualAndStartedAtLessThanOrderByStartedAtAsc(
            Instant start, Instant end);

    List<AttendanceSession> findAllByOvertimeReviewRequiredTrueOrderByStartedAtAsc();

    List<AttendanceSession> findAllByCheckedOutAtIsNull();
}
