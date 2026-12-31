package com.sargsoftech.sargcrm;

import com.sargsoftech.sargcrm.dto.EmployeeProfileContactRequest;
import com.sargsoftech.sargcrm.dto.EmployeeProfileRequest;
import com.sargsoftech.sargcrm.entity.UserAccount;
import com.sargsoftech.sargcrm.entity.UserRole;
import com.sargsoftech.sargcrm.exception.ApiException;
import com.sargsoftech.sargcrm.repository.UserAccountRepository;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.EmployeeProfileService;
import com.sargsoftech.sargcrm.service.PrivateAttachmentStorageService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest(properties = "app.upload-dir=target/test-profile-uploads")
class EmployeeProfileIntegrationTest {

    @Autowired
    private EmployeeProfileService profiles;

    @Autowired
    private UserAccountRepository users;

    @Autowired
    private PrivateAttachmentStorageService storage;

    @Autowired
    private JdbcTemplate jdbc;

    private UserAccount employee;
    private UserAccount otherEmployee;
    private UserAccount hr;
    private UserAccount admin;
    private UserAccount projectManager;

    @BeforeEach
    void setUp() {
        String suffix = UUID.randomUUID().toString();
        employee = createUser("EMPLOYEE", UserRole.EMPLOYEE, suffix);
        otherEmployee = createUser("OTHER", UserRole.EMPLOYEE, suffix);
        hr = createUser("HR", UserRole.HR, suffix);
        admin = createUser("ADMIN", UserRole.ADMIN, suffix);
        projectManager = createUser("PM", UserRole.PROJECT_MANAGER, suffix);
    }

    @AfterEach
    void cleanUp() throws IOException {
        List<String> userIds = List.of(
                employee.getId(), otherEmployee.getId(), hr.getId(), admin.getId(), projectManager.getId());
        List<String> storedNames = jdbc.queryForList(
                "SELECT stored_filename FROM employee_profile_files WHERE user_id IN (?, ?, ?, ?, ?)",
                String.class, userIds.toArray());
        for (String storedName : storedNames) {
            storage.delete(storedName);
        }
        jdbc.update("DELETE FROM employee_profile_files WHERE user_id IN (?, ?, ?, ?, ?)", userIds.toArray());
        jdbc.update("DELETE FROM employee_profiles WHERE user_id IN (?, ?, ?, ?, ?)", userIds.toArray());
        jdbc.update("DELETE FROM audit_logs WHERE actor_id IN (?, ?, ?, ?, ?)", userIds.toArray());
        users.deleteAll(List.of(employee, otherEmployee, hr, admin, projectManager));
        Files.deleteIfExists(Path.of("target/test-profile-uploads"));
    }

    @Test
    void selfContactAndHrManagedDetailsRespectProfileOwnership() {
        var contact = profiles.updateContact(
                employee.getId(),
                new EmployeeProfileContactRequest("555-0100", LocalDate.parse("1995-04-12")),
                UserPrincipal.from(employee)
        );
        assertThat(contact.phone()).isEqualTo("555-0100");
        assertThat(contact.dateOfBirth()).isEqualTo(LocalDate.parse("1995-04-12"));

        EmployeeProfileRequest managedDetails = new EmployeeProfileRequest(
                "555-0101", "Engineering", "Developer", LocalDate.parse("2020-01-15"),
                LocalDate.parse("1995-04-12"));
        assertThatThrownBy(() -> profiles.updateManagedProfile(
                employee.getId(), managedDetails, UserPrincipal.from(employee)))
                .isInstanceOf(ApiException.class);

        var updated = profiles.updateManagedProfile(
                employee.getId(), managedDetails, UserPrincipal.from(hr));
        assertThat(updated.department()).isEqualTo("Engineering");
        assertThat(updated.designation()).isEqualTo("Developer");
        assertThat(updated.joiningDate()).isEqualTo(LocalDate.parse("2020-01-15"));
        assertThat(profiles.profile(employee.getId(), UserPrincipal.from(admin)).role())
                .isEqualTo(UserRole.EMPLOYEE);
        assertThatThrownBy(() -> profiles.profile(employee.getId(), UserPrincipal.from(projectManager)))
                .isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> profiles.profile(hr.getId(), UserPrincipal.from(employee)))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void profileFilesArePrivateAndDownloadableToOwnerAndHr() {
        byte[] content = "%PDF-1.7\nprivate profile document".getBytes(java.nio.charset.StandardCharsets.US_ASCII);
        MockMultipartFile upload = new MockMultipartFile(
                "file", "employee-document.pdf", "application/pdf", content);

        var file = profiles.uploadFile(employee.getId(), upload, UserPrincipal.from(employee));
        assertThat(profiles.files(employee.getId(), UserPrincipal.from(employee)))
                .extracting(item -> item.id())
                .contains(file.id());
        assertThat(profiles.downloadFile(file.id(), UserPrincipal.from(employee)).content()).isEqualTo(content);
        assertThat(profiles.downloadFile(file.id(), UserPrincipal.from(hr)).content()).isEqualTo(content);
        assertThatThrownBy(() -> profiles.downloadFile(file.id(), UserPrincipal.from(otherEmployee)))
                .isInstanceOf(ApiException.class);
    }

    private UserAccount createUser(String prefix, UserRole role, String suffix) {
        return users.saveAndFlush(UserAccount.create(
                prefix + "-" + suffix,
                prefix.toLowerCase() + "-" + suffix,
                prefix.toLowerCase() + "-" + suffix + "@example.test",
                prefix + " Profile Test",
                "not-used-by-this-test",
                role,
                false
        ));
    }
}
