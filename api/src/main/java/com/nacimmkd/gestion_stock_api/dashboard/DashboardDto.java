package com.nacimmkd.gestion_stock_api.dashboard;

import com.nacimmkd.gestion_stock_api.products.CategoryCount;
import com.nacimmkd.gestion_stock_api.products.StockStats;
import java.util.List;

public record DashboardDto(
        long totalProducts,
        long totalQuantity,
        long normalStock,
        long outOfStock,
        long lowStock,
        List<CategoryCountDto> productsByCategory
) {

    public static DashboardDto of(StockStats stockStats, List<CategoryCount> categoryCounts) {
        return new DashboardDto(
                stockStats.getTotalProducts(),
                stockStats.getTotalQuantity(),
                stockStats.getNormalStock(),
                stockStats.getOutOfStock(),
                stockStats.getLowStock(),
                CategoryCountDto.of(categoryCounts)
        );
    }
}