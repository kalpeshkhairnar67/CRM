package com.sargsoftech.sargcrm.security;

import com.sargsoftech.sargcrm.exception.ApiException;
import org.springframework.http.HttpStatus;

import java.nio.charset.StandardCharsets;

public final class PasswordRules {

    private PasswordRules() {
    }

    public static boolean supportedByBcrypt(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length <= 72;
    }

    public static void requireBcryptCompatible(String password) {
        if (!supportedByBcrypt(password)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Password must not exceed 72 UTF-8 bytes");
        }
    }
}
