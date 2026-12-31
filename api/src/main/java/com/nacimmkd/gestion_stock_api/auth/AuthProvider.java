package com.nacimmkd.gestion_stock_api.auth;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum AuthProvider {
    GOOGLE("google");

    private final String registrationId;
}
