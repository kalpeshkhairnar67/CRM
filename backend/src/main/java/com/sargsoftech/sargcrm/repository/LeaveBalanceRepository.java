package com.sargsoftech.sargcrm.repository;

import com.sargsoftech.sargcrm.entity.LeaveBalance;
import com.sargsoftech.sargcrm.entity.LeaveType;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LeaveBalanceRepository extends JpaRepository<LeaveBalance, String> {

    Optional<LeaveBalance> findByUser_IdAndLeaveYearAndLeaveType(String userId, int year, LeaveType type);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select balance from LeaveBalance balance where balance.user.id = :userId and balance.leaveYear = :year and balance.leaveType = :type")
    Optional<LeaveBalance> findForUpdate(
            @Param("userId") String userId,
            @Param("year") int year,
            @Param("type") LeaveType type
    );

    List<LeaveBalance> findAllByUser_IdAndLeaveYearOrderByLeaveTypeAsc(String userId, int year);
}
