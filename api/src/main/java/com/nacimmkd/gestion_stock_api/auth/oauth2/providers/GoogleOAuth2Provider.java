package com.nacimmkd.gestion_stock_api.auth.oauth2.providers;

import com.nacimmkd.gestion_stock_api.auth.AuthProvider;
import com.nacimmkd.gestion_stock_api.auth.UserPrincipal;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2Provider;
import com.nacimmkd.gestion_stock_api.tenant.TenantRegistrationService;
import com.nacimmkd.gestion_stock_api.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
class GoogleOAuth2Provider implements OAuth2Provider {

    private final UserRepository users;
    private final TenantRegistrationService tenantRegistrationService;

    @Override
    public AuthProvider provider() {
        return AuthProvider.GOOGLE;
    }

    @Override
    @Transactional
    public UserPrincipal extractIdentity(OAuth2User user) {
        if (!(user instanceof OidcUser oidcUser)) {
            throw new OAuth2AuthenticationException("access_denied");
        }
        var token = oidcUser.getIdToken();
        String email = token.getEmail();
        String subject = token.getSubject();
        if (!Boolean.TRUE.equals(token.getEmailVerified()) || email == null || email.isBlank()
                || subject == null || subject.isBlank()) {
            throw new OAuth2AuthenticationException("access_denied");
        }
        String fullName = token.getFullName();
        String name = fullName == null || fullName.isBlank() ? email : fullName;
        String picture = token.getPicture();
        var account = users.findByProviderAndProviderUserId(provider(), subject)
                .map(existing -> {
                    if (!existing.isActive()) {
                        throw new OAuth2AuthenticationException("access_denied");
                    }
                    existing.updateProfile(name, email, picture);
                    return existing;
                })
                .orElseGet(() -> tenantRegistrationService.register(name, email, picture, provider(), subject));
        return UserPrincipal.from(account, true);
    }
}
