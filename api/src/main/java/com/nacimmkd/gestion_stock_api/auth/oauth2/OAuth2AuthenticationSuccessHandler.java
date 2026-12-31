package com.nacimmkd.gestion_stock_api.auth.oauth2;

import com.nacimmkd.gestion_stock_api.auth.AuthService;
import com.nacimmkd.gestion_stock_api.auth.CookieService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler {

    private final AuthService authService;
    private final CookieService cookies;

    @Value("${app.auth.google.success-url}")
    private String successUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        if (!(authentication instanceof OAuth2AuthenticationToken token)
                || !(token.getPrincipal() instanceof OidcUser user)) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        try {
            var tokens = authService.login(token.getAuthorizedClientRegistrationId(), user);
            response.addCookie(cookies.accessCookie(tokens.access()));
            response.addCookie(cookies.refreshCookie(tokens.refresh()));
        } catch (OAuth2AuthenticationException denied) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }
        var session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        response.sendRedirect(successUrl);
    }
}
