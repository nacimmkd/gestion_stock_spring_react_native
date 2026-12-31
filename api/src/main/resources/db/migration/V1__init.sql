CREATE TABLE tenants (
    id uuid PRIMARY KEY,
    name varchar(255) NOT NULL,
    created_at timestamptz NOT NULL
);

CREATE TABLE users (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES tenants (id),
    name text NOT NULL,
    email varchar(320) NOT NULL,
    picture text,
    role varchar(32) NOT NULL DEFAULT 'USER',
    provider varchar(32) NOT NULL,
    provider_user_id varchar(255) NOT NULL,
    active boolean NOT NULL DEFAULT true,
    CONSTRAINT uq_users_provider_provider_user_id UNIQUE (provider, provider_user_id)
);

CREATE INDEX idx_users_tenant ON users (tenant_id);

CREATE TABLE categories (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES tenants (id),
    name varchar(255) NOT NULL,
    CONSTRAINT uq_categories_tenant_name UNIQUE (tenant_id, name),
    CONSTRAINT uq_categories_tenant_id UNIQUE (tenant_id, id)
);

CREATE TABLE products (
    id uuid PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES tenants (id),
    category_id uuid NOT NULL,
    name varchar(255) NOT NULL,
    reference varchar(255) NOT NULL,
    description varchar(1000),
    quantity integer NOT NULL CHECK (quantity >= 0),
    alert_threshold integer NOT NULL CHECK (alert_threshold >= 0),
    created_at timestamptz NOT NULL,
    updated_at timestamptz,
    CONSTRAINT uq_products_tenant_reference UNIQUE (tenant_id, reference),
    CONSTRAINT fk_products_tenant_category FOREIGN KEY (tenant_id, category_id)
        REFERENCES categories (tenant_id, id)
);

CREATE INDEX idx_products_tenant_category ON products (tenant_id, category_id);
