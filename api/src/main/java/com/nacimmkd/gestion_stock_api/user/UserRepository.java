package com.nacimmkd.gestion_stock_api.user;

import com.nacimmkd.gestion_stock_api.auth.AuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByProviderAndProviderUserId(AuthProvider provider, String providerUserId);

    Optional<User> findByEmailAndTenant_NameAndActiveTrue(String email, String tenantName);

    boolean existsByIdAndActiveTrue(UUID id);
}
