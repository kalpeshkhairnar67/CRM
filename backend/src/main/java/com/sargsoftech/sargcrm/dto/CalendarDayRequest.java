package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.CalendarDayType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CalendarDayRequest(
        @NotNull CalendarDayType dayType,
        @Size(max = 160) String label
) {
}
