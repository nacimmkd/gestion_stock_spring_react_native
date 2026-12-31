package com.nacimmkd.gestion_stock_api.auth;

import com.nacimmkd.gestion_stock_api.user.Role;
import com.nacimmkd.gestion_stock_api.user.User;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;
import java.util.UUID;

public record UserPrincipal(UUID id, String email, Role role, UUID tenantId, boolean emailVerified) {

    public static UserPrincipal from(User user, boolean emailVerified) {
        return new UserPrincipal(user.getId(), user.getEmail(), user.getRole(),
                user.getTenant().getId(), emailVerified);
    }

    public List<SimpleGrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }
}
