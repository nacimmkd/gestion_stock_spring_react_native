package com.nacimmkd.gestion_stock_api.auth;

import com.nacimmkd.gestion_stock_api.auth.jwt.Jwt;
import com.nacimmkd.gestion_stock_api.auth.jwt.JwtService;
import com.nacimmkd.gestion_stock_api.auth.jwt.JwtType;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2ProviderRegistry;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2UserInfo;
import com.nacimmkd.gestion_stock_api.tenant.GuestDataSeeder;
import com.nacimmkd.gestion_stock_api.tenant.TenantRegistrationService;
import com.nacimmkd.gestion_stock_api.user.User;
import com.nacimmkd.gestion_stock_api.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import io.jsonwebtoken.JwtException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository users;
    private final JwtService jwtService;
    private final OAuth2ProviderRegistry oauth2Registry;
    private final TenantRegistrationService registrationService;
    private final GuestDataSeeder guestDataSeeder;

    @Transactional
    public AuthTokens login(String registrationId, OAuth2User oauthUser) {
        var provider = oauth2Registry.get(registrationId);
        var info = provider.extractUserInfo(oauthUser);
        var user = findOrRegister(provider.provider(), info);
        return issueTokens(user);
    }

    @Transactional
    public AuthTokens loginAsGuest() {
        var subject = UUID.randomUUID().toString();
        var user = registrationService.register("Invité",
                "guest-" + subject + "@guest.local", null, AuthProvider.GUEST, subject);
        users.flush();
        guestDataSeeder.seedFor(user.getTenant().getId());
        return issueTokens(user);
    }

    @Transactional(readOnly = true)
    public Jwt refresh(String refreshToken) {
        JwtService.RefreshClaims claims;
        try {
            claims = jwtService.parseRefresh(refreshToken);
        } catch (JwtException | IllegalArgumentException e) {
            throw unauthorized();
        }
        var user = getUserOrThrow(claims.principal());
        if (claims.tokenVersion() != user.getRefreshTokenVersion()) {
            throw unauthorized();
        }
        return jwtService.generate(user, JwtType.ACCESS);
    }

    @Transactional
    public void logout(UserPrincipal principal) {
        if (principal == null) {
            throw unauthorized();
        }
    }

    @Transactional(readOnly = true)
    public AuthenticatedUser getMe(UserPrincipal principal) {
        var user = getUserOrThrow(principal);
        return new AuthenticatedUser(user.getId().toString(), user.getEmail(),
                user.getName(), user.getPicture());
    }

    @Transactional(readOnly = true)
    public Optional<UserPrincipal> authenticate(String accessToken) {
        try {
            var principal = jwtService.parse(accessToken, JwtType.ACCESS);
            assertExistsByIdAndActive(principal);
            return Optional.of(principal);
        } catch (JwtException | IllegalArgumentException | ResponseStatusException e) {
            return Optional.empty();
        }
    }

    // helpers ----------------------------------------------------------

    private AuthTokens issueTokens(User user) {
        return new AuthTokens(
                jwtService.generate(user, JwtType.ACCESS),
                jwtService.generate(user, JwtType.REFRESH));
    }

    private User getUserOrThrow(UserPrincipal principal) {
        if (principal == null) {
            throw unauthorized();
        }
        return users.findById(principal.id())
                .filter(User::isActive)
                .filter(user -> principal.equals(UserPrincipal.from(user, true)))
                .orElseThrow(this::unauthorized);
    }

    private User findOrRegister(AuthProvider provider, OAuth2UserInfo info) {
        return users.findByProviderAndProviderUserId(provider, info.providerUserId())
                .map(existing -> {
                    if (!existing.isActive()) {
                        throw new OAuth2AuthenticationException("access_denied");
                    }
                    existing.updateProfile(info.name(), info.email(), info.picture());
                    return existing;
                })
                .orElseGet(() -> registrationService.register(
                        info.name(), info.email(), info.picture(),
                        provider, info.providerUserId()));
    }

    private void assertExistsByIdAndActive(UserPrincipal principal) {
        if ( principal == null || !users.existsByIdAndActiveTrue(principal.id())) {
            throw unauthorized();
        }
    }

    private ResponseStatusException unauthorized() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }
}
