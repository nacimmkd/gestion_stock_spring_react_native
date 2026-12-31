package com.nacimmkd.gestion_stock_api.auth.oauth2.providers;

import com.nacimmkd.gestion_stock_api.auth.AuthProvider;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2Provider;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2UserInfo;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Component;

@Component
class GoogleOAuth2Provider implements OAuth2Provider {

    @Override
    public AuthProvider provider() {
        return AuthProvider.GOOGLE;
    }

    @Override
    public OAuth2UserInfo extractUserInfo(OAuth2User user) {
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
        return new OAuth2UserInfo(subject, email, name, token.getPicture());
    }
}