package com.sargsoftech.sargcrm.repository;

import com.sargsoftech.sargcrm.entity.LeaveRequest;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, String> {

    List<LeaveRequest> findAllByApplicant_IdOrderByCreatedAtDesc(String applicantId);

    List<LeaveRequest> findAllByOrderByCreatedAtDesc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select request from LeaveRequest request where request.id = :requestId")
    Optional<LeaveRequest> findByIdForUpdate(@Param("requestId") String requestId);
}
