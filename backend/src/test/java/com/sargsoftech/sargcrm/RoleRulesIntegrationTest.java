package com.sargsoftech.sargcrm;

import com.sargsoftech.sargcrm.dto.FeedUpdateRequest;
import com.sargsoftech.sargcrm.dto.ProjectRequest;
import com.sargsoftech.sargcrm.dto.ProjectResponses;
import com.sargsoftech.sargcrm.dto.TaskCreateRequest;
import com.sargsoftech.sargcrm.dto.TemporaryPasswordResponse;
import com.sargsoftech.sargcrm.dto.UserCreateRequest;
import com.sargsoftech.sargcrm.dto.UserResponse;
import com.sargsoftech.sargcrm.dto.UserUpdateRequest;
import com.sargsoftech.sargcrm.entity.UserAccount;
import com.sargsoftech.sargcrm.entity.UserRole;
import com.sargsoftech.sargcrm.repository.UserAccountRepository;
import com.sargsoftech.sargcrm.security.JwtTokenService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class RoleRulesIntegrationTest {

    @Autowired
    private TestRestTemplate http;

    @Autowired
    private UserAccountRepository users;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private JwtTokenService tokens;

    private UserAccount admin;
    private UserAccount hr;
    private UserAccount manager;
    private UserAccount employee;
    private UserAccount outsider;
    private String marker;
    private String adminCreatedUserId;

    @BeforeEach
    void setUp() {
        marker = UUID.randomUUID().toString();
        admin = user(UserRole.ADMIN);
        hr = user(UserRole.HR);
        manager = user(UserRole.PROJECT_MANAGER);
        employee = user(UserRole.EMPLOYEE);
        outsider = user(UserRole.EMPLOYEE);
    }

    @AfterEach
    void cleanUp() {
        List<String> ids = List.of(admin.getId(), hr.getId(), manager.getId(),
                employee.getId(), outsider.getId());
        jdbc.update("DELETE FROM notifications WHERE body LIKE ?", "%" + marker + "%");
        jdbc.update("DELETE FROM feed_updates WHERE title LIKE ?", "%" + marker + "%");
        jdbc.update("""
                DELETE FROM task_comments WHERE task_id IN
                  (SELECT id FROM tasks WHERE project_id IN
                    (SELECT id FROM projects WHERE name LIKE ?))
                """, "%" + marker + "%");
        jdbc.update("""
                DELETE FROM daily_reports WHERE project_id IN
                  (SELECT id FROM projects WHERE name LIKE ?)
                """, "%" + marker + "%");
        jdbc.update("""
                DELETE FROM tasks WHERE project_id IN
                  (SELECT id FROM projects WHERE name LIKE ?)
                """, "%" + marker + "%");
        jdbc.update("""
                DELETE FROM project_modules WHERE project_id IN
                  (SELECT id FROM projects WHERE name LIKE ?)
                """, "%" + marker + "%");
        jdbc.update("""
                DELETE FROM project_members WHERE project_id IN
                  (SELECT id FROM projects WHERE name LIKE ?)
                """, "%" + marker + "%");
        jdbc.update("DELETE FROM projects WHERE name LIKE ?", "%" + marker + "%");
        jdbc.update("DELETE FROM audit_logs WHERE actor_id IN (?, ?, ?, ?, ?)", ids.toArray());
        if (adminCreatedUserId != null) users.deleteById(adminCreatedUserId);
        users.deleteAllById(ids);
    }

    @Test
    void userManagementIsAdminOnlyAndHrCannotEditAdminAccounts() {
        ResponseEntity<String> create = http.exchange("/api/users", HttpMethod.POST,
                request(hr, new UserCreateRequest("EMP-" + marker, "new-" + marker,
                        marker + "@example.test", "New employee", "TemporaryPassword123",
                        UserRole.EMPLOYEE)), String.class);
        ResponseEntity<String> reset = http.exchange("/api/users/" + admin.getId() + "/reset-password",
                HttpMethod.POST, request(hr, null), String.class);
        ResponseEntity<String> edit = http.exchange("/api/users/" + admin.getId(), HttpMethod.PUT,
                request(hr, new UserUpdateRequest(admin.getEmployeeId(), admin.getUsername(),
                        admin.getEmail(), admin.getDisplayName(), UserRole.ADMIN, true)), String.class);
        ResponseEntity<String> roleChange = http.exchange("/api/users/" + employee.getId(), HttpMethod.PUT,
                request(hr, new UserUpdateRequest(employee.getEmployeeId(), employee.getUsername(),
                        employee.getEmail(), employee.getDisplayName(), UserRole.PROJECT_MANAGER, true)),
                String.class);
        ResponseEntity<String> deactivate = http.exchange("/api/users/" + employee.getId(), HttpMethod.PUT,
                request(hr, new UserUpdateRequest(employee.getEmployeeId(), employee.getUsername(),
                        employee.getEmail(), employee.getDisplayName(), UserRole.EMPLOYEE, false)),
                String.class);
        ResponseEntity<UserResponse> employeeEdit = http.exchange("/api/users/" + employee.getId(), HttpMethod.PUT,
                request(hr, new UserUpdateRequest("HR-" + marker.substring(0, 8), employee.getUsername(),
                        "edited-" + marker + "@example.test", "Edited employee", UserRole.EMPLOYEE, true)),
                UserResponse.class);
        ResponseEntity<UserResponse> adminCreated = http.exchange("/api/users", HttpMethod.POST,
                request(admin, new UserCreateRequest("NEW-" + marker.substring(0, 8), "new-" + marker,
                        "new-" + marker + "@example.test", "Admin-created employee",
                        "TemporaryPassword123", UserRole.EMPLOYEE)), UserResponse.class);
        assertThat(adminCreated.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(adminCreated.getBody()).isNotNull();
        adminCreatedUserId = adminCreated.getBody().id();
        ResponseEntity<TemporaryPasswordResponse> adminReset = http.exchange(
                "/api/users/" + adminCreatedUserId + "/reset-password", HttpMethod.POST,
                request(admin, null), TemporaryPasswordResponse.class);

        assertThat(create.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(reset.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(edit.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(roleChange.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(deactivate.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(employeeEdit.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(employeeEdit.getBody().displayName()).isEqualTo("Edited employee");
        assertThat(adminReset.getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    @Test
    void onlyAdminAndHrCanManageCompanyFeed() {
        FeedUpdateRequest update = new FeedUpdateRequest(
                "Role rules " + marker, LocalDateTime.of(2027, 1, 5, 9, 0),
                "Office", "Role rules feed " + marker);

        assertThat(http.exchange("/api/feed", HttpMethod.GET, request(employee, null), String.class)
                .getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(http.exchange("/api/feed", HttpMethod.POST, request(manager, update), String.class)
                .getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(http.exchange("/api/feed", HttpMethod.POST, request(employee, update), String.class)
                .getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);

        ResponseEntity<String> hrCreated = http.exchange("/api/feed", HttpMethod.POST,
                request(hr, update), String.class);
        assertThat(hrCreated.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(http.exchange("/api/feed", HttpMethod.POST,
                request(admin, new FeedUpdateRequest("Admin " + marker,
                        update.startsAt(), update.place(), update.description())), String.class)
                .getStatusCode()).isEqualTo(HttpStatus.CREATED);
    }

    @Test
    void projectManagerCanAssignWithoutLeaderOnlyInsideOwnedProjects() {
        ProjectRequest request = new ProjectRequest("PM " + marker, "Client", manager.getId(), null,
                LocalDate.parse("2027-01-01"), null, "Description", "Requirements",
                List.of(employee.getId()), List.of());
        ResponseEntity<ProjectResponses.Project> created = http.exchange("/api/projects", HttpMethod.POST,
                request(manager, request), ProjectResponses.Project.class);
        assertThat(created.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        ProjectResponses.Project project = created.getBody();
        assertThat(project.teamLeaderId()).isNull();

        ResponseEntity<String> task = http.exchange("/api/tasks", HttpMethod.POST,
                request(manager, new TaskCreateRequest(project.id(), employee.getId(),
                        "Task " + marker, "MEDIUM", null, "")), String.class);
        assertThat(task.getStatusCode()).isEqualTo(HttpStatus.CREATED);

        ResponseEntity<ProjectResponses.Project> otherProject = http.exchange("/api/projects", HttpMethod.POST,
                request(admin, new ProjectRequest("Admin " + marker, "Client", null, null,
                        LocalDate.parse("2027-01-01"), null, "Description", "Requirements",
                        List.of(employee.getId()), List.of())), ProjectResponses.Project.class);
        assertThat(otherProject.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(http.exchange("/api/tasks", HttpMethod.POST,
                request(manager, new TaskCreateRequest(otherProject.getBody().id(), employee.getId(),
                        "Cross-scope " + marker, "MEDIUM", null, "")), String.class)
                .getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(http.exchange("/api/tasks", HttpMethod.POST,
                request(manager, new TaskCreateRequest(project.id(), outsider.getId(),
                        "Non-member " + marker, "MEDIUM", null, "")), String.class)
                .getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    private UserAccount user(UserRole role) {
        String unique = UUID.randomUUID().toString();
        return users.saveAndFlush(UserAccount.create(
                "RULE-" + unique.substring(0, 8), "rules-" + unique,
                "rules-" + unique + "@example.test", "Rules " + role.name(),
                "not-used-by-this-test", role, false));
    }

    private <T> HttpEntity<T> request(UserAccount account, T body) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(tokens.createAccessToken(account));
        return new HttpEntity<>(body, headers);
    }
}
