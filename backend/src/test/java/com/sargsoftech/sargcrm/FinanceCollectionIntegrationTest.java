package com.sargsoftech.sargcrm;

import com.sargsoftech.sargcrm.dto.CollectionLinkRequest;
import com.sargsoftech.sargcrm.dto.CollectionSubmissionRequest;
import com.sargsoftech.sargcrm.dto.CompanyAccountRequest;
import com.sargsoftech.sargcrm.dto.FinanceTransactionRequest;
import com.sargsoftech.sargcrm.entity.UserAccount;
import com.sargsoftech.sargcrm.entity.UserRole;
import com.sargsoftech.sargcrm.exception.ApiException;
import com.sargsoftech.sargcrm.repository.UserAccountRepository;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.CollectionService;
import com.sargsoftech.sargcrm.service.FinanceService;
import com.sargsoftech.sargcrm.service.PrivateAttachmentStorageService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class FinanceCollectionIntegrationTest {

    @Autowired
    private FinanceService finance;

    @Autowired
    private CollectionService collection;

    @Autowired
    private UserAccountRepository users;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private PrivateAttachmentStorageService fileStorage;

    @Autowired
    private TestRestTemplate restTemplate;

    @LocalServerPort
    private int port;

    private UserAccount admin;
    private UserAccount hr;
    private UserAccount employee;
    private UserAccount projectManager;
    private UserPrincipal adminPrincipal;
    private UserPrincipal hrPrincipal;
    private UserPrincipal employeePrincipal;
    private UserPrincipal projectManagerPrincipal;

    @BeforeEach
    void setUp() {
        admin = createUser(UserRole.ADMIN);
        hr = createUser(UserRole.HR);
        employee = createUser(UserRole.EMPLOYEE);
        projectManager = createUser(UserRole.PROJECT_MANAGER);
        adminPrincipal = UserPrincipal.from(admin);
        hrPrincipal = UserPrincipal.from(hr);
        employeePrincipal = UserPrincipal.from(employee);
        projectManagerPrincipal = UserPrincipal.from(projectManager);
    }

    @AfterEach
    void cleanUp() throws IOException {
        List<String> stored = jdbc.queryForList("""
                SELECT f.stored_filename FROM collection_files f
                JOIN collection_submissions s ON s.id = f.submission_id
                JOIN collection_links l ON l.id = s.link_id WHERE l.created_by = ?
                """, String.class, admin.getId());
        for (String name : stored) fileStorage.delete(name);
        jdbc.update("""
                DELETE FROM collection_files WHERE submission_id IN
                    (SELECT id FROM collection_submissions WHERE link_id IN
                        (SELECT id FROM collection_links WHERE created_by = ?))
                """, admin.getId());
        jdbc.update("""
                DELETE FROM collection_submissions WHERE link_id IN
                    (SELECT id FROM collection_links WHERE created_by = ?)
                """, admin.getId());
        jdbc.update("DELETE FROM collection_links WHERE created_by = ?", admin.getId());
        jdbc.update("""
                DELETE FROM finance_transactions WHERE account_id IN
                    (SELECT id FROM company_accounts WHERE created_by = ?)
                """, admin.getId());
        jdbc.update("DELETE FROM company_accounts WHERE created_by = ?", admin.getId());
        jdbc.update("DELETE FROM audit_logs WHERE actor_id IN (?, ?, ?, ?)",
                admin.getId(), hr.getId(), employee.getId(), projectManager.getId());
        users.deleteAllById(List.of(admin.getId(), hr.getId(), employee.getId(), projectManager.getId()));
    }

    @Test
    void financeLedgerIsAdminOnlyAndCollectionLinksArePrivateAndSingleUse() {
        var account = finance.createAccount(new CompanyAccountRequest(
                "Sarg Softech", "ACCT-" + UUID.randomUUID(), "finance@example", new BigDecimal("1000.00")
        ), adminPrincipal);
        finance.addTransaction(account.id(), new FinanceTransactionRequest(
                "INCOME", "Client payment", "Invoice paid", "Example Client",
                new BigDecimal("250.00"), "Bank transfer", LocalDate.parse("2026-12-20")
        ), adminPrincipal);
        finance.addTransaction(account.id(), new FinanceTransactionRequest(
                "EXPENSE", "Office", "Equipment", "Supplier",
                new BigDecimal("100.00"), "UPI", LocalDate.parse("2026-12-21")
        ), adminPrincipal);

        var updatedAccount = finance.accounts(adminPrincipal).getFirst();
        assertThat(updatedAccount.currentBalance()).isEqualByComparingTo("1150.00");
        assertThat(finance.transactions(account.id(), adminPrincipal)).hasSize(2);
        assertThat(finance.summary(LocalDate.parse("2026-12-01"), LocalDate.parse("2026-12-31"),
                adminPrincipal).net()).isEqualByComparingTo("150.00");
        assertThatThrownBy(() -> finance.accounts(hrPrincipal)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> finance.accounts(employeePrincipal)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> finance.accounts(projectManagerPrincipal)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> finance.addTransaction(account.id(), new FinanceTransactionRequest(
                "INCOME", "Other", "", "", new BigDecimal("1.00"), "Cash", LocalDate.now()
        ), employeePrincipal)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> collection.links(hrPrincipal)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> collection.links(employeePrincipal)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> collection.links(projectManagerPrincipal)).isInstanceOf(ApiException.class);

        var link = collection.createLink(new CollectionLinkRequest("Executive inquiry", "BUSINESS", 24, "Rhea Shah"),
                adminPrincipal);
        assertThat(jdbc.queryForObject("SELECT token_hash FROM collection_links WHERE id = ?",
                String.class, link.id())).isNotEqualTo(link.token());
        assertThat(collection.publicForm(link.token()).title()).isEqualTo("Executive inquiry");
        assertThat(collection.publicForm(link.token()).executiveName()).isEqualTo("Rhea Shah");
        var publicResponse = restTemplate.getForEntity(
                "http://localhost:" + port + "/api/public/collection/" + link.token(),
                com.sargsoftech.sargcrm.dto.CollectionResponses.PublicForm.class);
        assertThat(publicResponse.getStatusCode()).isEqualTo(HttpStatus.OK);

        var submission = collection.submit(link.token(), new CollectionSubmissionRequest(
                "Example Contact", "contact@example.test", "555-0100", "Pune", "Example Co",
                "Services", "50000", "Q1", "Please contact our company"
        ), png("site-photo.png"));
        assertThat(submission.customerName()).isEqualTo("Example Contact");
        assertThat(submission.filledBy()).isEqualTo("Rhea Shah");
        assertThat(submission.file()).isNotNull();
        assertThatThrownBy(() -> collection.submit(link.token(), new CollectionSubmissionRequest(
                "Another Contact", "", "", "", "", "", "", "", "Duplicate"
        ), null)).isInstanceOf(ApiException.class);
        assertThat(collection.submissions(adminPrincipal)).extracting("id").containsExactly(submission.id());
        assertThat(collection.downloadFile(submission.file().id(), adminPrincipal).content())
                .startsWith(new byte[]{(byte) 0x89, 'P', 'N', 'G'});
        assertThatThrownBy(() -> collection.submissions(hrPrincipal)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> collection.submissions(employeePrincipal)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> collection.submissions(projectManagerPrincipal)).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> collection.downloadFile(submission.file().id(), hrPrincipal))
                .isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> collection.publicForm(link.token())).isInstanceOf(ApiException.class);
    }

    @Test
    void businessAndGpSubmissionsPreserveLegacyDynamicFields() {
        var websiteLink = collection.createLink(
                new CollectionLinkRequest("Website inquiry", "BUSINESS", 24, "Rhea Shah"), adminPrincipal);
        var website = collection.submit(websiteLink.token(), new CollectionSubmissionRequest(
                "Web contact", "web@example.test", "", "", "Example Co", "", "", "", "",
                java.util.Map.of("workType", "Website", "websiteType", "e-commerce", "totalAmount", "50000")
        ), null);
        assertThat(website.extraFields()).containsEntry("workType", "Website")
                .containsEntry("websiteType", "e-commerce")
                .containsEntry("totalAmount", "50000");
        assertThat(website.filledBy()).isEqualTo("Rhea Shah");

        var gpLink = collection.createLink(
                new CollectionLinkRequest("GP details", "GP", 24, "Rhea Shah"), adminPrincipal);
        assertThatThrownBy(() -> collection.submit(gpLink.token(), new CollectionSubmissionRequest(
                "", "", "", "", "", "", "", "", "", java.util.Map.of()
        ), null)).isInstanceOf(ApiException.class);
        assertThat(collection.publicForm(gpLink.token()).category()).isEqualTo("GP");

        var gp = collection.submit(gpLink.token(), new CollectionSubmissionRequest(
                "", "", "", "", "", "", "", "", "",
                java.util.Map.of(
                        "gpName", "Sample Gram Panchayat",
                        "district", "Pune",
                        "taluka", "Haveli",
                        "sarpanchName", "Asha Patil",
                        "sarpanchMobile", "555-0101",
                        "y1name", "Water conservation",
                        "y1status", "Ongoing"
                )
        ), null);
        assertThat(gp.customerName()).isEqualTo("Asha Patil");
        assertThat(gp.company()).isEqualTo("Sample Gram Panchayat");
        assertThat(gp.place()).isEqualTo("Haveli, Pune");
        assertThat(gp.extraFields()).containsEntry("y1name", "Water conservation")
                .containsEntry("y1status", "Ongoing");
    }

    @Test
    void adminCanRevokeOnlyUnusedCollectionLinks() {
        var link = collection.createLink(new CollectionLinkRequest("Temporary inquiry", "OTHER", 24),
                adminPrincipal);
        assertThatThrownBy(() -> collection.revokeLink(link.id(), hrPrincipal)).isInstanceOf(ApiException.class);

        collection.revokeLink(link.id(), adminPrincipal);
        assertThat(collection.links(adminPrincipal)).anySatisfy(record -> {
            assertThat(record.id()).isEqualTo(link.id());
            assertThat(record.revokedAt()).isNotNull();
        });
        assertThatThrownBy(() -> collection.publicForm(link.token())).isInstanceOf(ApiException.class);
        assertThatThrownBy(() -> collection.revokeLink(link.id(), adminPrincipal)).isInstanceOf(ApiException.class);
    }

    private UserAccount createUser(UserRole role) {
        String unique = UUID.randomUUID().toString();
        return users.saveAndFlush(UserAccount.create("FIN-" + unique.substring(0, 8),
                "finance-" + unique, "finance-" + unique + "@example.test",
                "Finance " + role.name(), "not-used-by-this-test", role, false));
    }

    private MockMultipartFile png(String name) {
        return new MockMultipartFile("photo", name, "image/png",
                new byte[]{(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10, 0});
    }
}
