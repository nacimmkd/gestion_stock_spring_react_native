package com.nacimmkd.gestion_stock_api.tenant;

import com.nacimmkd.gestion_stock_api.auth.AuthProvider;
import com.nacimmkd.gestion_stock_api.user.Role;
import com.nacimmkd.gestion_stock_api.user.User;
import com.nacimmkd.gestion_stock_api.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TenantRegistrationService {

    private final TenantRepository tenants;
    private final UserRepository users;

    @Transactional
    public User register(String name, String email, String picture, AuthProvider provider, String providerUserId) {
        if (users.findByProviderAndProviderUserId(provider, providerUserId).isPresent()) {
            throw new IllegalStateException("Un compte existe déjà pour cet utilisateur");
        }
        var tenant = new Tenant();
        tenant.setName("Mon stock");
        tenants.save(tenant);
        return users.save(User.builder()
                .name(name)
                .email(email)
                .picture(picture)
                .provider(provider)
                .providerUserId(providerUserId)
                .role(Role.USER)
                .tenant(tenant)
                .build());
    }
}
