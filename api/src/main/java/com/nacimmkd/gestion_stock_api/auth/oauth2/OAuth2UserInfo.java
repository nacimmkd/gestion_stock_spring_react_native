package com.nacimmkd.gestion_stock_api.auth.oauth2;

public record OAuth2UserInfo(String providerUserId, String email, String name, String picture) {
}