package com.nacimmkd.gestion_stock_api.auth;

import com.nacimmkd.gestion_stock_api.auth.jwt.Jwt;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth/mobile")
@RequiredArgsConstructor
public class MobileAuthController {

    private final AuthService authService;

    @PostMapping("/guest")
    AuthTokens loginAsGuest() {
        return authService.loginAsGuest();
    }

    @GetMapping("/me")
    AuthenticatedUser me(@AuthenticationPrincipal UserPrincipal principal) {
        return authService.getMe(principal);
    }

    @PostMapping("/refresh")
    AuthTokens refresh(@Valid @RequestBody RefreshTokenRequest request) {
        var accessToken = authService.refresh(request.refreshToken());
        return new AuthTokens(
                accessToken,
                null
        );
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@AuthenticationPrincipal UserPrincipal principal) {
        authService.logout(principal);
    }
}
