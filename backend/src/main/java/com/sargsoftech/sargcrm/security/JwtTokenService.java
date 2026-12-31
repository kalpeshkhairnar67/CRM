package com.sargsoftech.sargcrm.security;

import com.sargsoftech.sargcrm.entity.UserAccount;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.util.Date;

@Service
public class JwtTokenService {

    private final SecretKey signingKey;
    private final Clock clock;
    private final Duration accessTokenDuration;

    public JwtTokenService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.access-token-minutes}") long accessTokenMinutes,
            Clock clock
    ) {
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            throw new IllegalArgumentException("JWT_SECRET must contain at least 32 UTF-8 bytes");
        }
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
        this.clock = clock;
        this.accessTokenDuration = Duration.ofMinutes(accessTokenMinutes);
    }

    public String createAccessToken(UserAccount user) {
        Date issuedAt = Date.from(clock.instant());
        return Jwts.builder()
                .subject(user.getId())
                .claim("sv", user.getSessionVersion())
                .issuedAt(issuedAt)
                .expiration(Date.from(issuedAt.toInstant().plus(accessTokenDuration)))
                .signWith(signingKey)
                .compact();
    }

    public Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .clock(() -> Date.from(clock.instant()))
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
