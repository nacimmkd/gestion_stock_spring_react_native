package com.nacimmkd.gestion_stock_api.auth;

import com.nacimmkd.gestion_stock_api.auth.jwt.Jwt;

public record AuthTokens(Jwt access, Jwt refresh) {
}
