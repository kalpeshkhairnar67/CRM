package com.sargsoftech.sargcrm.controller;

import com.sargsoftech.sargcrm.config.RefreshCookieFactory;
import com.sargsoftech.sargcrm.dto.AuthResponse;
import com.sargsoftech.sargcrm.dto.CurrentUserResponse;
import com.sargsoftech.sargcrm.dto.LoginRequest;
import com.sargsoftech.sargcrm.dto.PasswordChangeRequest;
import com.sargsoftech.sargcrm.dto.SetupRequest;
import com.sargsoftech.sargcrm.dto.UserResponse;
import com.sargsoftech.sargcrm.security.UserPrincipal;
import com.sargsoftech.sargcrm.service.AuthService;
import com.sargsoftech.sargcrm.service.AuthSession;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;
    private final RefreshCookieFactory cookieFactory;

    public AuthController(AuthService authService, RefreshCookieFactory cookieFactory) {
        this.authService = authService;
        this.cookieFactory = cookieFactory;
    }

    @PostMapping("/setup")
    public ResponseEntity<AuthResponse> setup(@Valid @RequestBody SetupRequest request) {
        return withSession(authService.createFirstAdmin(request));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest servletRequest
    ) {
        return withSession(authService.login(request, servletRequest.getRemoteAddr()));
    }

    @PostMapping("/auth/refresh")
    public ResponseEntity<AuthResponse> refresh(
            @CookieValue(name = RefreshCookieFactory.COOKIE_NAME, required = false) String refreshToken
    ) {
        return withSession(authService.refresh(refreshToken));
    }

    @PostMapping("/auth/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(name = RefreshCookieFactory.COOKIE_NAME, required = false) String refreshToken
    ) {
        authService.logout(refreshToken);
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookieFactory.clear().toString()).build();
    }

    @GetMapping("/auth/me")
    public CurrentUserResponse currentUser(@AuthenticationPrincipal UserPrincipal principal) {
        return new CurrentUserResponse(authService.currentUser(principal));
    }

    @PostMapping("/auth/password")
    public ResponseEntity<Void> changePassword(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PasswordChangeRequest request
    ) {
        authService.changePassword(principal, request);
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookieFactory.clear().toString()).build();
    }

    private ResponseEntity<AuthResponse> withSession(AuthSession session) {
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookieFactory.create(session.refreshToken()).toString())
                .body(session.response());
    }
}
