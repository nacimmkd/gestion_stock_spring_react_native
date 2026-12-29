package com.nacimmkd.gestion_stock_api.products;

public class InsufficientStockException extends RuntimeException {
    public InsufficientStockException(String message) {
        super(message);
    }
}
