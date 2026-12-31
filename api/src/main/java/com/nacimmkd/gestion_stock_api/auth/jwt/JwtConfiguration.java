package com.nacimmkd.gestion_stock_api.auth.jwt;

import io.jsonwebtoken.Jwts;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;

@Configuration
@EnableConfigurationProperties(JwtProperties.class)
class JwtConfiguration {

    @Bean
    SecretKey jwtSigningKey(JwtProperties props) {
        if (props.secret() == null || props.secret().isBlank()) {
            return Jwts.SIG.HS256.key().build();
        }
        byte[] key = Base64.getDecoder().decode(props.secret());
        if (key.length < 32) {
            throw new IllegalArgumentException("La clé JWT doit contenir au moins 32 octets");
        }
        return new SecretKeySpec(key, "HmacSHA256");
    }
}
