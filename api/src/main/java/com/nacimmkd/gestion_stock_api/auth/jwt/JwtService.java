package com.nacimmkd.gestion_stock_api.auth.jwt;

import com.nacimmkd.gestion_stock_api.auth.UserPrincipal;
import com.nacimmkd.gestion_stock_api.user.Role;
import com.nacimmkd.gestion_stock_api.user.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {
    private static final String ISSUER = "GESTION_STOCK_API";
    private final SecretKey key;
    private final JwtProperties properties;
    private final JwtParser parser;

    public JwtService(SecretKey key, JwtProperties properties) {
        this.key = key;
        this.properties = properties;
        this.parser = Jwts.parser()
                .verifyWith(key)
                .requireIssuer(ISSUER)
                .sig()
                .clear()
                .add(Jwts.SIG.HS256)
                .and().build();
    }

    public Jwt generate(User user, JwtType type) {
        var principal = UserPrincipal.from(user, true);
        var lifetime = switch (type) {
            case ACCESS -> properties.accessTokenDuration();
            case REFRESH -> properties.refreshTokenDuration();
        };
        var now = Instant.now();
        var builder = Jwts.builder().issuer(ISSUER).subject(principal.id().toString())
                .claim("type", type.name())
                .claim("tenantId", principal.tenantId().toString())
                .claim("role", principal.role().name())
                .claim("email", principal.email())
                .claim("emailVerified", principal.emailVerified())
                .issuedAt(Date.from(now)).expiration(Date.from(now.plus(lifetime)));
        if (type == JwtType.REFRESH) {
            builder.claim("ver", user.getRefreshTokenVersion());
        }
        return new Jwt(builder.signWith(key, Jwts.SIG.HS256).compact(), lifetime);
    }

    public UserPrincipal parse(String token, JwtType expectedType) {
        return toPrincipal(parseClaims(token, expectedType));
    }

    public RefreshClaims parseRefresh(String token) {
        var claims = parseClaims(token, JwtType.REFRESH);
        return new RefreshClaims(toPrincipal(claims), required(claims, "ver", Integer.class));
    }

    private Claims parseClaims(String token, JwtType expectedType) {
        var claims = parser.parseSignedClaims(token).getPayload();
        if (claims.getExpiration() == null || !expectedType.name().equals(claims.get("type"))) {
            throw new JwtException("Type ou expiration du jeton invalide");
        }
        return claims;
    }

    private static UserPrincipal toPrincipal(Claims claims) {
        return new UserPrincipal(
                UUID.fromString(required(claims, "sub", String.class)),
                required(claims, "email", String.class),
                Role.valueOf(required(claims, "role", String.class)),
                UUID.fromString(required(claims, "tenantId", String.class)),
                required(claims, "emailVerified", Boolean.class));
    }

    private static <T> T required(Claims claims, String name, Class<T> type) {
        var value = claims.get(name, type);
        if (value == null) {
            throw new JwtException("Champ JWT manquant : " + name);
        }
        return value;
    }

    public record RefreshClaims(UserPrincipal principal, int tokenVersion) {}
}