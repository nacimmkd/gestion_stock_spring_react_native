package com.nacimmkd.gestion_stock_api.products;

import jakarta.persistence.criteria.Path;
import org.springframework.data.jpa.domain.Specification;

import java.util.UUID;

public final class ProductSpecs {

    private ProductSpecs() {}

    public static Specification<Product> nameOrCategoryOrBarcodeContains(String search) {
        return (root, query, cb) -> {
            if (search == null || search.isBlank()) return null;

            var pattern = "%" + search.trim().toLowerCase() + "%";
            return cb.or(
                    cb.like(cb.lower(root.get("name")), pattern),
                    cb.like(cb.lower(root.get("category").get("name")), pattern),
                    cb.like(cb.lower(root.get("barcode")), pattern)
            );
        };
    }

    public static Specification<Product> hasBarcode(String barcode) {
        return (root, query, cb) -> {
            if (barcode == null || barcode.isBlank()) return null;
            return cb.equal(root.get("barcode"), barcode.trim());
        };
    }

    public static Specification<Product> hasCategory(UUID categoryId) {
        return (root, query, cb) -> {
            if (categoryId == null) return null;
            return cb.equal( root.get("category").get("id"), categoryId );
        };
    }

    public static Specification<Product> hasStatus(StockStatus status) {
        return (root, query, cb) -> {
            if (status == null) return null;

            Path<Integer> quantity = root.get("quantity");
            Path<Integer> threshold = root.get("alertThreshold");

            return switch (status) {
                case RUPTURE -> cb.equal(quantity, 0);
                case FAIBLE -> cb.and(
                        cb.greaterThan(quantity, 0),
                        cb.lessThanOrEqualTo(quantity, threshold)
                );
                case NORMAL -> cb.greaterThan(quantity, threshold);
            };
        };
    }
}
