package com.sargsoftech.sargcrm.dto;

import java.time.LocalDate;

public record AttendanceDayResponse(
        LocalDate date,
        String status,
        long regularSeconds,
        long overtimeSeconds
) {
}
