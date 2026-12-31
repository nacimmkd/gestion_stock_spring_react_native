package com.nacimmkd.gestion_stock_api.auth.jwt;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.convert.DurationUnit;

import java.time.Duration;
import java.time.temporal.ChronoUnit;

@ConfigurationProperties("jwt")
public record JwtProperties(String secret,
                            @DurationUnit(ChronoUnit.SECONDS) Duration accessTokenDuration,
                            @DurationUnit(ChronoUnit.SECONDS) Duration refreshTokenDuration) {
    public JwtProperties {
        validateDuration(accessTokenDuration);
        validateDuration(refreshTokenDuration);
    }

    private static void validateDuration(Duration duration) {
        if (duration == null || duration.toSeconds() < 1 || duration.toSeconds() > Integer.MAX_VALUE) {
            throw new IllegalArgumentException("Durée JWT incompatible avec la durée de vie du cookie");
        }
    }
}
