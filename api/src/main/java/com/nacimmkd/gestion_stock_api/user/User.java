package com.nacimmkd.gestion_stock_api.user;

import com.nacimmkd.gestion_stock_api.auth.AuthProvider;
import com.nacimmkd.gestion_stock_api.tenant.Tenant;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "users", uniqueConstraints = @UniqueConstraint(
        name = "uq_users_provider_provider_user_id", columnNames = {"provider", "provider_user_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, columnDefinition = "text")
    private String name;

    @Column(nullable = false, length = 320)
    private String email;

    @Column(columnDefinition = "text")
    private String picture;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private AuthProvider provider;

    @Column(name = "provider_user_id", nullable = false)
    private String providerUserId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(name = "refresh_token_version", nullable = false)
    @Builder.Default
    private int refreshTokenVersion = 0;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    public void updateProfile(String name, String email, String picture) {
        this.name = name;
        this.email = email;
        this.picture = picture;
    }
}
