package com.sargsoftech.sargcrm.config;

import com.sargsoftech.sargcrm.service.AttendanceService;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@EnableScheduling
public class AttendanceSchedulingConfiguration {

    private final AttendanceService attendance;

    public AttendanceSchedulingConfiguration(AttendanceService attendance) {
        this.attendance = attendance;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void recoverMissedAttendanceBoundaries() {
        attendance.recoverMissedBoundaries();
    }

    @Scheduled(cron = "0 * * * * *")
    public void autoCheckoutRegularSessions() {
        attendance.autoCheckoutPastRegularSessions();
    }

    @Scheduled(cron = "0 * * * * *")
    public void splitOvertimeAtWorkingDayStart() {
        attendance.splitOvertimeAtWorkingDayStart();
    }

    @Scheduled(cron = "0 * * * * *", zone = "Asia/Kolkata")
    public void flagStaleOvertimeSessions() {
        attendance.flagStaleOvertimeSessions();
    }
}
