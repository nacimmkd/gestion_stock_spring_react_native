package com.nacimmkd.gestion_stock_api.auth.jwt;

public enum JwtType {
    ACCESS("access"),
    REFRESH("refresh");

    final String claim;

    JwtType(String claim) {
        this.claim = claim;
    }
}
