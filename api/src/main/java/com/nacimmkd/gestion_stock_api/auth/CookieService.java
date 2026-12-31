package com.nacimmkd.gestion_stock_api.auth;

import com.nacimmkd.gestion_stock_api.auth.jwt.Jwt;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class CookieService {

    public static final String ACCESS_COOKIE_NAME = "STOCK_ACCESS";
    public static final String REFRESH_COOKIE_NAME = "STOCK_REFRESH";
    public static final String REFRESH_PATH = "/api/v1/auth/refresh";
    private static final String ACCESS_PATH = "/api";

    @Value("${app.auth.cookie-secure}")
    private boolean secure;

    public void clear(HttpServletResponse response) {
        response.addCookie(cookie(ACCESS_COOKIE_NAME, ACCESS_PATH, "", 0));
        response.addCookie(cookie(REFRESH_COOKIE_NAME, REFRESH_PATH, "", 0));
    }

    public Cookie accessCookie(Jwt jwt) {
        return cookie(ACCESS_COOKIE_NAME, ACCESS_PATH, jwt.token(), Math.toIntExact(jwt.lifetime().toSeconds()));
    }

    public Cookie refreshCookie(Jwt jwt) {
        return cookie(REFRESH_COOKIE_NAME, REFRESH_PATH, jwt.token(), Math.toIntExact(jwt.lifetime().toSeconds()));
    }

    private Cookie cookie(String name, String path, String value, int lifetime) {
        var cookie = new Cookie(name, value);
        cookie.setHttpOnly(true);
        cookie.setSecure(secure);
        cookie.setAttribute("SameSite", "Lax");
        cookie.setPath(path);
        cookie.setMaxAge(lifetime);
        return cookie;
    }
}
