package com.nacimmkd.gestion_stock_api.auth;

import com.nacimmkd.gestion_stock_api.auth.filters.JwtAuthenticationFilter;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2AuthenticationFailureHandler;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2AuthenticationSuccessHandler;
import jakarta.servlet.DispatcherType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.DefaultOAuth2AuthorizationRequestResolver;
import org.springframework.security.oauth2.client.web.HttpSessionOAuth2AuthorizedClientRepository;
import org.springframework.security.oauth2.client.web.OAuth2AuthorizationRequestCustomizers;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    @Bean
    UrlBasedCorsConfigurationSource corsConfigurationSource(@Value("${app.auth.web-origin}") String allowedOrigin) {
        var cors = new CorsConfiguration();
        cors.setAllowedOrigins(List.of(allowedOrigin));
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        cors.setAllowedHeaders(List.of("*"));
        cors.setAllowCredentials(true);
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", cors);
        return source;
    }

    @Bean
    SecurityFilterChain securityFilterChain(
            HttpSecurity http, AuthService authService,
            @Value("${app.auth.cookie-secure}") boolean secure,
            UrlBasedCorsConfigurationSource corsConfigurationSource,
            @Value("${app.auth.google.client-id}") String clientId,
            @Value("${app.auth.google.client-secret}") String clientSecret,
            @Value("${app.auth.google.redirect-uri}") String redirectUri,
            OAuth2AuthenticationSuccessHandler successHandler,
            OAuth2AuthenticationFailureHandler failureHandler) throws Exception {
        var unauthorized = new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED);
        var csrfTokens = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfTokens.setCookieCustomizer(cookie -> cookie.path("/").sameSite("Lax").secure(secure));
        RequestMatcher bearerTokenRequest = request -> {
            var authorization = request.getHeader(HttpHeaders.AUTHORIZATION);
            return authorization != null && authorization.startsWith("Bearer ");
        };
        http
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(new JwtAuthenticationFilter(authService), AnonymousAuthenticationFilter.class)
                .csrf(csrf -> csrf
                        .spa()
                        .csrfTokenRepository(csrfTokens)
                        .ignoringRequestMatchers("/api/v1/auth/mobile/guest", "/api/v1/auth/mobile/refresh")
                        .ignoringRequestMatchers(bearerTokenRequest))
                .cors(cors -> cors.configurationSource(corsConfigurationSource))
                .requestCache(AbstractHttpConfigurer::disable)
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(unauthorized))
                .authorizeHttpRequests(requests -> requests
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers(HttpMethod.GET,
                                "/actuator", "/actuator/**",
                                "/v3/api-docs", "/v3/api-docs/**",
                                "/swagger-ui.html", "/swagger-ui/**",
                                "/oauth2/authorization/google", "/login/oauth2/code/google").permitAll()
                        .requestMatchers(HttpMethod.POST, CookieService.REFRESH_PATH, "/api/v1/auth/guest",
                                "/api/v1/auth/mobile/guest", "/api/v1/auth/mobile/refresh").permitAll()
                        .anyRequest().authenticated());

        if (!clientId.isBlank() && !clientSecret.isBlank()) {
            var google = CommonOAuth2Provider.GOOGLE.getBuilder("google")
                    .clientId(clientId).clientSecret(clientSecret).redirectUri(redirectUri).build();
            var clients = new InMemoryClientRegistrationRepository(google);
            var authorizationRequests = new DefaultOAuth2AuthorizationRequestResolver(
                    clients, "/oauth2/authorization");
            authorizationRequests.setAuthorizationRequestCustomizer(OAuth2AuthorizationRequestCustomizers.withPkce());

            var oidcUserService = new OidcUserService();
            oidcUserService.setRetrieveUserInfo(request -> false);

            http.oauth2Login(oauth -> oauth
                    .clientRegistrationRepository(clients)
                    .loginPage("/oauth2/authorization/google")
                    .authorizationEndpoint(endpoint -> endpoint.authorizationRequestResolver(authorizationRequests))
                    .authorizedClientRepository(new HttpSessionOAuth2AuthorizedClientRepository())
                    .userInfoEndpoint(endpoint -> endpoint.oidcUserService(oidcUserService))
                    .successHandler(successHandler)
                    .failureHandler(failureHandler));
        }

        return http.build();
    }
}
