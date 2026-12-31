package com.sargsoftech.sargcrm.dto;

import com.sargsoftech.sargcrm.entity.OfficeCalendarDay;
import com.sargsoftech.sargcrm.entity.CalendarDayType;

import java.time.LocalDate;

public record CalendarDayResponse(LocalDate date, CalendarDayType dayType, String label) {
    public static CalendarDayResponse from(OfficeCalendarDay day) {
        return new CalendarDayResponse(day.getDate(), day.getDayType(), day.getLabel());
    }
}
