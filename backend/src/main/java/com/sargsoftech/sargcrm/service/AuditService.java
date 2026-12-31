package com.sargsoftech.sargcrm.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class AuditService {

    private final JdbcTemplate jdbcTemplate;

    public AuditService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void record(String actorId, String action, String entityType, String entityId) {
        jdbcTemplate.update(
                "INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, details) VALUES (?, ?, ?, ?, NULL)",
                actorId,
                action,
                entityType,
                entityId
        );
    }
}
