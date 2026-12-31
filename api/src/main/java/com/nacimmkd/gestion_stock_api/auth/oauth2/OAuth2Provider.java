package com.nacimmkd.gestion_stock_api.auth.oauth2;

import com.nacimmkd.gestion_stock_api.auth.AuthProvider;
import org.springframework.security.oauth2.core.user.OAuth2User;

public interface OAuth2Provider {
    AuthProvider provider();
    OAuth2UserInfo extractUserInfo(OAuth2User user);
}
