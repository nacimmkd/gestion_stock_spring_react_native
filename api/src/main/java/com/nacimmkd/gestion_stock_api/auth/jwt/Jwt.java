package com.nacimmkd.gestion_stock_api.auth.jwt;

import java.time.Duration;

public record Jwt(String token, Duration lifetime) {}
