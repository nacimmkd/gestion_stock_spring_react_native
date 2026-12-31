package com.nacimmkd.gestion_stock_api.auth.oauth2;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Slf4j
@Component
public class OAuth2AuthenticationFailureHandler implements AuthenticationFailureHandler {

    @Value("${app.auth.web-origin}")
    private String webOrigin;

    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
                                        AuthenticationException exception) throws IOException {
        var session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        String reason = exception instanceof OAuth2AuthenticationException oauth
                ? oauth.getError().getErrorCode() : "authentication_failed";
        // Only report known error codes. Provider descriptions can include request details.
        String message = switch (reason) {
            case "authorization_request_not_found", "invalid_state_parameter" ->
                    "La session de connexion a expiré ou le navigateur n’a pas transmis son cookie.";
            case "access_denied" -> "La connexion a été refusée.";
            case "invalid_token_response", "invalid_grant", "invalid_client" ->
                    "L’API n’a pas pu échanger le code auprès de Google.";
            default -> "L’authentification Google a échoué.";
        };
        log.warn("Échec OAuth2 Google ({}), exception {}", reason.matches("[a-z_]{1,64}") ? reason : "unknown",
                exception.getClass().getSimpleName());
        response.setHeader("Cache-Control", "no-store");
        response.sendRedirect(webOrigin + "/?authError=" + URLEncoder.encode(message, StandardCharsets.UTF_8));
    }
}
