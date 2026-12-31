package com.sargsoftech.sargcrm.service;

import com.sargsoftech.sargcrm.dto.TemporaryPasswordResponse;
import com.sargsoftech.sargcrm.dto.UserCreateRequest;
import com.sargsoftech.sargcrm.dto.UserResponse;
import com.sargsoftech.sargcrm.dto.UserUpdateRequest;
import com.sargsoftech.sargcrm.entity.UserAccount;
import com.sargsoftech.sargcrm.entity.UserRole;
import com.sargsoftech.sargcrm.exception.ApiException;
import com.sargsoftech.sargcrm.repository.RefreshTokenRepository;
import com.sargsoftech.sargcrm.repository.UserAccountRepository;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.security.PasswordRules;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Clock;
import java.util.Base64;
import java.util.List;
import java.util.Locale;

@Service
public class UserService {

    private final UserAccountRepository users;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;
    private final SecureRandom secureRandom = new SecureRandom();
    private final Clock clock;

    public UserService(
            UserAccountRepository users,
            RefreshTokenRepository refreshTokens,
            PasswordEncoder passwordEncoder,
            AuditService auditService,
            Clock clock
    ) {
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.passwordEncoder = passwordEncoder;
        this.auditService = auditService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> list(String search) {
        List<UserAccount> records = users.findAllByOrderByDisplayNameAsc();
        if (search == null || search.isBlank()) {
            return records.stream().map(UserResponse::from).toList();
        }
        String query = search.trim().toLowerCase(Locale.ROOT);
        return records.stream()
                .filter(user -> user.getDisplayName().toLowerCase(Locale.ROOT).contains(query)
                        || user.getUsername().toLowerCase(Locale.ROOT).contains(query)
                        || user.getEmail().toLowerCase(Locale.ROOT).contains(query)
                        || user.getEmployeeId().toLowerCase(Locale.ROOT).contains(query))
                .map(UserResponse::from)
                .toList();
    }

    @Transactional
    public UserResponse create(UserCreateRequest request, UserPrincipal actor) {
        PasswordRules.requireBcryptCompatible(request.password());
        UserAccount user = users.saveAndFlush(UserAccount.create(
                request.employeeId().trim(),
                request.username().trim(),
                request.email().trim().toLowerCase(Locale.ROOT),
                request.displayName().trim(),
                passwordEncoder.encode(request.password()),
                request.role(),
                true
        ));
        auditService.record(actor.id(), "USER_CREATED", "user", user.getId());
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse update(String userId, UserUpdateRequest request, UserPrincipal actor) {
        UserAccount user = find(userId);
        if (UserRole.valueOf(actor.role()) == UserRole.HR
                && (user.getRole() != UserRole.EMPLOYEE
                || request.role() != UserRole.EMPLOYEE
                || request.active() != user.isActive())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "HR may only edit employee details");
        }
        boolean revokeSessions = user.getRole() != request.role() || (user.isActive() && !request.active());
        user.updateProfile(
                request.employeeId().trim(),
                request.username().trim(),
                request.email().trim().toLowerCase(Locale.ROOT),
                request.displayName().trim(),
                request.role(),
                request.active()
        );
        if (revokeSessions) {
            user.invalidateSessions();
            refreshTokens.revokeAllActiveByUserId(user.getId(), clock.instant());
        }
        users.save(user);
        auditService.record(actor.id(), "USER_UPDATED", "user", user.getId());
        return UserResponse.from(user);
    }

    @Transactional
    public TemporaryPasswordResponse resetPassword(String userId, UserPrincipal actor) {
        UserAccount user = find(userId);
        byte[] bytes = new byte[24];
        secureRandom.nextBytes(bytes);
        String temporaryPassword = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        user.replacePassword(passwordEncoder.encode(temporaryPassword), true);
        refreshTokens.revokeAllActiveByUserId(user.getId(), clock.instant());
        users.save(user);
        auditService.record(actor.id(), "USER_PASSWORD_RESET", "user", user.getId());
        return new TemporaryPasswordResponse(temporaryPassword);
    }

    private UserAccount find(String userId) {
        return users.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
