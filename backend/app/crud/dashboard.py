from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.product import Product
from app.models.customer import Customer
from app.models.order import Order, OrderStatus
from app.schemas.order import DashboardStats

LOW_STOCK_THRESHOLD = 10


def get_dashboard_stats(db: Session) -> DashboardStats:
    total_products = db.query(func.count(Product.id)).scalar() or 0
    total_customers = db.query(func.count(Customer.id)).scalar() or 0
    total_orders = db.query(func.count(Order.id)).scalar() or 0

    # Revenue: sum of total_price for all non-cancelled orders
    revenue_total = (
        db.query(func.coalesce(func.sum(Order.total_price), 0))
        .filter(Order.status != OrderStatus.CANCELLED)
        .scalar()
    )

    pending_orders = (
        db.query(func.count(Order.id))
        .filter(Order.status == OrderStatus.PENDING)
        .scalar() or 0
    )

    # Low-stock products (quantity <= threshold)
    low_stock_rows = (
        db.query(Product)
        .filter(Product.quantity <= LOW_STOCK_THRESHOLD)
        .order_by(Product.quantity.asc())
        .all()
    )
    low_stock_items = [
        {"id": p.id, "name": p.name, "sku": p.sku, "quantity": p.quantity}
        for p in low_stock_rows
    ]

    return DashboardStats(
        total_products=total_products,
        total_customers=total_customers,
        total_orders=total_orders,
        low_stock_products=len(low_stock_items),
        low_stock_items=low_stock_items,
        revenue_total=float(revenue_total),
        pending_orders=pending_orders,
    )
