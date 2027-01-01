package com.nacimmkd.gestion_stock_api.products;

import com.nacimmkd.gestion_stock_api.categories.CategoryDto;
import java.time.Instant;
import java.util.UUID;

public record ProductDetailsDto(
        UUID id,
        String name,
        String reference,
        String barcode,
        String description,
        CategoryDto category,
        int quantity,
        int alertThreshold,
        StockStatus status,
        Instant updatedAt
) {
    public static ProductDetailsDto of(Product p) {
        return new ProductDetailsDto(
                p.getId(),
                p.getName(),
                p.getReference(),
                p.getBarcode(),
                p.getDescription(),
                CategoryDto.of(p.getCategory()),
                p.getQuantity(),
                p.getAlertThreshold(),
                p.getStatus(),
                p.getUpdatedAt());
    }
}
