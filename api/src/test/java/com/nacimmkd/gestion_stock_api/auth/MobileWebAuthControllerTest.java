package com.nacimmkd.gestion_stock_api.auth;

import com.nacimmkd.gestion_stock_api.auth.jwt.Jwt;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2AuthenticationFailureHandler;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2AuthenticationSuccessHandler;
import com.nacimmkd.gestion_stock_api.user.Role;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Duration;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MobileAuthController.class)
@Import({SecurityConfig.class, MobileWebAuthControllerTest.TestSecurityConfig.class})
class MobileWebAuthControllerTest {

    @TestConfiguration
    @EnableWebSecurity
    static class TestSecurityConfig {
    }

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private OAuth2AuthenticationSuccessHandler successHandler;

    @MockitoBean
    private OAuth2AuthenticationFailureHandler failureHandler;

    @Test
    void loginAsGuestReturnsTokenPairWithoutCsrf() throws Exception {
        var tokens = new AuthTokens(
                new Jwt("access-jwt", Duration.ofSeconds(1800)),
                new Jwt("refresh-jwt", Duration.ofSeconds(604800))
        );
        when(authService.loginAsGuest()).thenReturn(tokens);

        mockMvc.perform(post("/api/v1/auth/mobile/guest"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").value("access-jwt"))
                .andExpect(jsonPath("$.accessTokenExpiresIn").value(1800))
                .andExpect(jsonPath("$.refreshToken").value("refresh-jwt"))
                .andExpect(jsonPath("$.refreshTokenExpiresIn").value(604800));
    }

    @Test
    void refreshReturnsNewAccessTokenWithoutCsrf() throws Exception {
        when(authService.refresh("refresh-jwt"))
                .thenReturn(new Jwt("new-access-jwt", Duration.ofSeconds(1800)));

        mockMvc.perform(post("/api/v1/auth/mobile/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"refresh-jwt\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").value("new-access-jwt"))
                .andExpect(jsonPath("$.accessTokenExpiresIn").value(1800));
    }

    @Test
    void refreshRejectsBlankToken() throws Exception {
        mockMvc.perform(post("/api/v1/auth/mobile/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void meReturnsAuthenticatedUserWithBearerToken() throws Exception {
        var principal = new UserPrincipal(UUID.randomUUID(), "guest@guest.local", Role.USER, UUID.randomUUID(), true);
        when(authService.authenticate("access-jwt")).thenReturn(Optional.of(principal));
        when(authService.getMe(principal))
                .thenReturn(new AuthenticatedUser(principal.id().toString(), principal.email(), "Invité", null));

        mockMvc.perform(get("/api/v1/auth/mobile/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer access-jwt"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(principal.id().toString()))
                .andExpect(jsonPath("$.email").value("guest@guest.local"))
                .andExpect(jsonPath("$.name").value("Invité"));
    }

    @Test
    void meRejectsUnauthenticatedRequest() throws Exception {
        mockMvc.perform(get("/api/v1/auth/mobile/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logoutSucceedsWithBearerTokenWithoutCsrf() throws Exception {
        var principal = new UserPrincipal(UUID.randomUUID(), "guest@guest.local", Role.USER, UUID.randomUUID(), true);
        when(authService.authenticate("access-jwt")).thenReturn(Optional.of(principal));

        mockMvc.perform(post("/api/v1/auth/mobile/logout")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer access-jwt"))
                .andExpect(status().isNoContent());

        verify(authService).logout(principal);
    }

    @Test
    void invalidBearerTokenDoesNotFallBackToCookie() throws Exception {
        var principal = new UserPrincipal(UUID.randomUUID(), "guest@guest.local", Role.USER, UUID.randomUUID(), true);
        when(authService.authenticate("invalid-bearer")).thenReturn(Optional.empty());
        when(authService.authenticate("valid-cookie")).thenReturn(Optional.of(principal));

        mockMvc.perform(post("/api/v1/auth/mobile/logout")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer invalid-bearer")
                        .cookie(new Cookie(CookieService.ACCESS_COOKIE_NAME, "valid-cookie")))
                .andExpect(status().isUnauthorized());
    }
}
