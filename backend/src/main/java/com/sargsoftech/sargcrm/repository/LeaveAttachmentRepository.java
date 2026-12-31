package com.sargsoftech.sargcrm.repository;

import com.sargsoftech.sargcrm.entity.LeaveAttachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LeaveAttachmentRepository extends JpaRepository<LeaveAttachment, String> {
    Optional<LeaveAttachment> findByRequest_Id(String requestId);
}
