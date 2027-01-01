package com.nacimmkd.gestion_stock_api.products;

import com.nacimmkd.gestion_stock_api.categories.CategoryDto;
import java.util.List;
import java.util.UUID;

public record ProductSummaryDto(
      UUID id,
      String name,
      String barcode,
      CategoryDto category,
      int quantity,
      int alertThreshold,
      StockStatus status
) {

    public static ProductSummaryDto of(Product p) {
        return new ProductSummaryDto(
                p.getId(),
                p.getName(),
                p.getBarcode(),
                CategoryDto.of(p.getCategory()),
                p.getQuantity(),
                p.getAlertThreshold(),
                p.getStatus()
        );
    }

    public static List<ProductSummaryDto> of(List<Product> products) {
        return products.stream()
                .map(ProductSummaryDto::of)
                .toList();
    }
}
