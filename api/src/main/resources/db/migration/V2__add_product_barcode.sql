ALTER TABLE products
    ADD COLUMN barcode varchar(255);

CREATE UNIQUE INDEX uq_products_tenant_barcode
    ON products (tenant_id, barcode)
    WHERE barcode IS NOT NULL;
