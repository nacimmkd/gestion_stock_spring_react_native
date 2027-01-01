package com.nacimmkd.gestion_stock_api.products;

import com.nacimmkd.gestion_stock_api.auth.AuthService;
import com.nacimmkd.gestion_stock_api.auth.SecurityConfig;
import com.nacimmkd.gestion_stock_api.auth.UserPrincipal;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2AuthenticationFailureHandler;
import com.nacimmkd.gestion_stock_api.auth.oauth2.OAuth2AuthenticationSuccessHandler;
import com.nacimmkd.gestion_stock_api.categories.CategoryDto;
import com.nacimmkd.gestion_stock_api.shared.GlobalExceptionHandler;
import com.nacimmkd.gestion_stock_api.user.Role;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProductController.class)
@Import({SecurityConfig.class, GlobalExceptionHandler.class, ProductControllerTest.TestSecurityConfig.class})
class ProductControllerTest {

    @TestConfiguration
    @EnableWebSecurity
    static class TestSecurityConfig {
    }

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ProductService productService;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private OAuth2AuthenticationSuccessHandler successHandler;

    @MockitoBean
    private OAuth2AuthenticationFailureHandler failureHandler;

    @Test
    void getProductsFiltersByBarcode() throws Exception {
        var principal = new UserPrincipal(UUID.randomUUID(), "guest@guest.local", Role.USER, UUID.randomUUID(), true);
        var productId = UUID.randomUUID();
        var categoryId = UUID.randomUUID();
        var summary = new ProductSummaryDto(
                productId,
                "Clavier",
                "3000000000001",
                new CategoryDto(categoryId, "Informatique"),
                15,
                5,
                StockStatus.NORMAL
        );

        when(authService.authenticate("access-jwt")).thenReturn(Optional.of(principal));
        when(productService.getAll(isNull(), eq("3000000000001"), isNull(), isNull(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(summary)));

        mockMvc.perform(get("/api/v1/products")
                        .param("barcode", "3000000000001")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer access-jwt"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(productId.toString()))
                .andExpect(jsonPath("$.content[0].name").value("Clavier"))
                .andExpect(jsonPath("$.content[0].barcode").value("3000000000001"));
    }

    @Test
    void getProductReturnsBarcodeInDetails() throws Exception {
        var principal = new UserPrincipal(UUID.randomUUID(), "guest@guest.local", Role.USER, UUID.randomUUID(), true);
        var productId = UUID.randomUUID();
        var categoryId = UUID.randomUUID();
        var dto = new ProductDetailsDto(
                productId,
                "Clavier",
                "REF-001",
                "3000000000001",
                "Clavier mécanique",
                new CategoryDto(categoryId, "Informatique"),
                15,
                5,
                StockStatus.NORMAL,
                Instant.now()
        );

        when(authService.authenticate("access-jwt")).thenReturn(Optional.of(principal));
        when(productService.getById(productId)).thenReturn(dto);

        mockMvc.perform(get("/api/v1/products/{productId}", productId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer access-jwt"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(productId.toString()))
                .andExpect(jsonPath("$.reference").value("REF-001"))
                .andExpect(jsonPath("$.barcode").value("3000000000001"));
    }

    @Test
    void getProductsRejectsUnauthenticatedRequest() throws Exception {
        mockMvc.perform(get("/api/v1/products")
                        .param("barcode", "3000000000001"))
                .andExpect(status().isUnauthorized());
    }
}
