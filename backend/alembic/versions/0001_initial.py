"""initial schema

Revision ID: 0001_initial
Revises:
Create Date: 2024-01-01 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Use raw SQL for everything — avoids SQLAlchemy Enum auto-create events

    op.execute("""
        CREATE TYPE orderstatus AS ENUM (
            'pending','confirmed','shipped','delivered','cancelled'
        )
    """)

    op.execute("""
        CREATE TABLE products (
            id          SERIAL PRIMARY KEY,
            name        VARCHAR(255) NOT NULL,
            sku         VARCHAR(100) NOT NULL,
            description TEXT,
            price       NUMERIC(10,2) NOT NULL,
            quantity    INTEGER NOT NULL DEFAULT 0,
            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            CONSTRAINT ck_products_quantity_non_negative CHECK (quantity >= 0),
            CONSTRAINT ck_products_price_positive        CHECK (price > 0)
        )
    """)
    op.execute("CREATE UNIQUE INDEX ix_products_sku ON products (sku)")
    op.execute("CREATE INDEX ix_products_id ON products (id)")

    op.execute("""
        CREATE TABLE customers (
            id         SERIAL PRIMARY KEY,
            name       VARCHAR(255) NOT NULL,
            email      VARCHAR(320) NOT NULL,
            phone      VARCHAR(50),
            address    VARCHAR(500),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    """)
    op.execute("CREATE UNIQUE INDEX ix_customers_email ON customers (email)")
    op.execute("CREATE INDEX ix_customers_id ON customers (id)")

    op.execute("""
        CREATE TABLE orders (
            id          SERIAL PRIMARY KEY,
            customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
            status      orderstatus NOT NULL DEFAULT 'pending',
            total_price NUMERIC(12,2) NOT NULL DEFAULT 0,
            notes       VARCHAR(1000),
            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    """)
    op.execute("CREATE INDEX ix_orders_id ON orders (id)")
    op.execute("CREATE INDEX ix_orders_customer_id ON orders (customer_id)")

    op.execute("""
        CREATE TABLE order_items (
            id         SERIAL PRIMARY KEY,
            order_id   INTEGER NOT NULL REFERENCES orders(id)   ON DELETE CASCADE,
            product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
            quantity   INTEGER NOT NULL,
            unit_price NUMERIC(10,2) NOT NULL,
            CONSTRAINT ck_order_items_quantity_positive   CHECK (quantity > 0),
            CONSTRAINT ck_order_items_unit_price_positive CHECK (unit_price > 0)
        )
    """)
    op.execute("CREATE INDEX ix_order_items_id ON order_items (id)")
    op.execute("CREATE INDEX ix_order_items_order_id ON order_items (order_id)")
    op.execute("CREATE INDEX ix_order_items_product_id ON order_items (product_id)")


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS order_items")
    op.execute("DROP TABLE IF EXISTS orders")
    op.execute("DROP TABLE IF EXISTS customers")
    op.execute("DROP TABLE IF EXISTS products")
    op.execute("DROP TYPE IF EXISTS orderstatus")
