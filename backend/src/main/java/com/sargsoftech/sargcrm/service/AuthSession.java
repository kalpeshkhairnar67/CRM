package com.sargsoftech.sargcrm.service;

import com.sargsoftech.sargcrm.dto.AuthResponse;

public record AuthSession(AuthResponse response, String refreshToken) {
}
