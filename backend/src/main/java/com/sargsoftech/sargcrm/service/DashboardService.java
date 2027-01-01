package com.sargsoftech.sargcrm.service;

import com.sargsoftech.sargcrm.dto.AttendanceTeamMemberResponse;
import com.sargsoftech.sargcrm.dto.DashboardResponse;
import com.sargsoftech.sargcrm.dto.FeedItemResponse;
import com.sargsoftech.sargcrm.dto.WorkforceSummaryResponse;
import com.sargsoftech.sargcrm.entity.UserRole;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

@Service
public class DashboardService {

    private final AttendanceService attendance;
    private final AttendancePolicyService policies;
    private final CommunicationService communication;
    private final LeaveService leaveService;
    private final Clock clock;

    public DashboardService(
            AttendanceService attendance,
            AttendancePolicyService policies,
            CommunicationService communication,
            LeaveService leaveService,
            Clock clock
    ) {
        this.attendance = attendance;
        this.policies = policies;
        this.communication = communication;
        this.leaveService = leaveService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public DashboardResponse view(UserPrincipal principal) {
        ZoneId zone = ZoneId.of(policies.getPolicy().getTimezone());
        Instant now = clock.instant();
        LocalDate today = now.atZone(zone).toLocalDate();
        LocalTime time = now.atZone(zone).toLocalTime();
        String greeting = time.isBefore(LocalTime.NOON)
                ? "Good morning"
                : time.isBefore(LocalTime.of(17, 0)) ? "Good afternoon" : "Good evening";

        boolean canSeeTeam = principal.role().equals(UserRole.ADMIN.name())
                || principal.role().equals(UserRole.HR.name());
        List<AttendanceTeamMemberResponse> team = canSeeTeam ? attendance.team(today) : List.of();
        long present = team.stream().filter(member -> member.status().equals("Present")).count();
        long onLeave = team.stream().filter(member -> member.status().equals("On leave")).count();
        boolean workingDay = attendance.isWorkingDay(today);
        boolean beforeCutoff = !workingDay || now.atZone(zone).toLocalTime().isBefore(policies.getPolicy().getWorkEnd());
        long absent = workingDay && !beforeCutoff
                ? Math.max(0, team.size() - present - onLeave)
                : 0;
        long onProject = team.stream().filter(member -> member.workMode() != null).count();
        long pendingApprovals = canSeeTeam ? leaveService.pendingApprovalCount(principal) : 0;
        WorkforceSummaryResponse workforce = new WorkforceSummaryResponse(
                team.size(), present, absent, onProject, pendingApprovals);
        List<FeedItemResponse> feed = communication.feed().stream()
                .map(item -> new FeedItemResponse(
                        item.id(),
                        item.title(),
                        item.startsAt().toLocalDate(),
                        item.startsAt().toLocalTime().toString(),
                        item.place(),
                        item.description()
                ))
                .toList();
        return new DashboardResponse(greeting, attendance.summary(principal), workforce, feed, team);
    }

}
