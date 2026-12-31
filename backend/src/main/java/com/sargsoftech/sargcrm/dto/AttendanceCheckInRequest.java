package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.AttendanceWorkMode;
import jakarta.validation.constraints.NotNull;

public record AttendanceCheckInRequest(@NotNull AttendanceWorkMode workMode) {
}
