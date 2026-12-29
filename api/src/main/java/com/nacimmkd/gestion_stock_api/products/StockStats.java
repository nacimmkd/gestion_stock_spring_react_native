package com.nacimmkd.gestion_stock_api.products;

public interface StockStats {
    long getTotalProducts();
    long getTotalQuantity();
    long getNormalStock();
    long getOutOfStock();
    long getLowStock();
}