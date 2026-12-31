package com.nacimmkd.gestion_stock_api.auth;

public record AuthenticatedUser(String id, String email, String name, String picture) {
}
