package com.nacimmkd.gestion_stock_api.auth;

import com.nacimmkd.gestion_stock_api.shared.ErrorDto;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class WebAuthController {

    private final AuthService authService;
    private final CookieService cookies;

    @PostMapping("/api/v1/auth/guest")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void loginAsGuest(HttpServletResponse response) {
        var tokens = authService.loginAsGuest();
        response.addCookie(cookies.accessCookie(tokens.access()));
        response.addCookie(cookies.refreshCookie(tokens.refresh()));
    }

    @GetMapping("/api/v1/auth/me")
    AuthenticatedUser me(@AuthenticationPrincipal UserPrincipal principal) {
        return authService.getMe(principal);
    }

    @PostMapping(CookieService.REFRESH_PATH)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void refresh(@CookieValue(name = CookieService.REFRESH_COOKIE_NAME, defaultValue = "") String refreshToken,
                 HttpServletResponse response) {
        response.addCookie(cookies.accessCookie(authService.refresh(refreshToken)));
    }

    @PostMapping("/api/v1/auth/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@AuthenticationPrincipal UserPrincipal principal, HttpServletResponse response) {
        authService.logout(principal);
        cookies.clear(response);
    }

    // Spring Security intercepts this URL when Google credentials are configured.
    @GetMapping("/oauth2/authorization/google")
    ResponseEntity<ErrorDto> googleUnavailable() {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(new ErrorDto("Connexion Google indisponible. Configurez GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET."));
    }
}
