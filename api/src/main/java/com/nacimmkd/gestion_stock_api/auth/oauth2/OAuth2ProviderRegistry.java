package com.nacimmkd.gestion_stock_api.auth.oauth2;

import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component
public class OAuth2ProviderRegistry {

    private final Map<String, OAuth2Provider> providers;

    public OAuth2ProviderRegistry(List<OAuth2Provider> list) {
        this.providers = list.stream().collect(Collectors.toMap(
                p -> p.provider().name().toLowerCase(Locale.ROOT), Function.identity()));
    }

    public OAuth2Provider get(String registrationId) {
        var provider = providers.get(registrationId);
        if (provider == null) {
            throw new OAuth2AuthenticationException("access_denied");
        }
        return provider;
    }
}