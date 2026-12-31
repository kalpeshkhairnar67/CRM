package com.sargsoftech.sargcrm.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
public class RefreshCookieFactory {

    public static final String COOKIE_NAME = "sargcrm_refresh";

    private final boolean secure;
    private final long refreshTokenDays;

    public RefreshCookieFactory(
            @Value("${app.auth.refresh-cookie-secure}") boolean secure,
            @Value("${app.auth.refresh-token-days}") long refreshTokenDays
    ) {
        this.secure = secure;
        this.refreshTokenDays = refreshTokenDays;
    }

    public ResponseCookie create(String token) {
        return ResponseCookie.from(COOKIE_NAME, token)
                .httpOnly(true)
                .secure(secure)
                .sameSite("Lax")
                .path("/api/auth")
                .maxAge(Duration.ofDays(refreshTokenDays))
                .build();
    }

    public ResponseCookie clear() {
        return ResponseCookie.from(COOKIE_NAME, "")
                .httpOnly(true)
                .secure(secure)
                .sameSite("Lax")
                .path("/api/auth")
                .maxAge(Duration.ZERO)
                .build();
    }
}
