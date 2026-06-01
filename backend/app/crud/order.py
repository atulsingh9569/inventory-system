from sqlalchemy.orm import Session, joinedload
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status

from app.models.order import Order, OrderItem, OrderStatus
from app.models.product import Product
from app.schemas.order import OrderCreate, OrderStatusUpdate
from app.crud.customer import get_customer


def get_order(db: Session, order_id: int) -> Order:
    order = (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.product),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with id {order_id} not found.",
        )
    return order


def get_orders(db: Session, skip: int = 0, limit: int = 100) -> list[Order]:
    return (
        db.query(Order)
        .options(
            joinedload(Order.customer),
            joinedload(Order.items).joinedload(OrderItem.product),
        )
        .offset(skip)
        .limit(limit)
        .all()
    )


def create_order(db: Session, payload: OrderCreate) -> Order:
    """
    Business logic enforced here:
    1. Customer must exist.
    2. Every product must exist.
    3. Each product must have sufficient stock.
    4. Stock is reduced atomically inside a single transaction.
    5. total_price is calculated server-side from current product prices.
    6. unit_price snapshot is stored per order item.
    """
    # 1. Validate customer
    get_customer(db, payload.customer_id)

    # 2 & 3. Validate all products and stock upfront before mutating anything
    resolved_items: list[tuple[Product, int]] = []
    for item in payload.items:
        product = db.get(Product, item.product_id)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with id {item.product_id} not found.",
            )
        if product.quantity < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Insufficient stock for '{product.name}' (SKU: {product.sku}). "
                    f"Requested: {item.quantity}, Available: {product.quantity}."
                ),
            )
        resolved_items.append((product, item.quantity))

    # 4. Deduct stock & 5. Calculate total — all in-memory before commit
    total_price = 0.0
    order_items: list[OrderItem] = []

    for product, qty in resolved_items:
        product.quantity -= qty  # stock reduction
        unit_price = float(product.price)
        total_price += unit_price * qty
        order_items.append(
            OrderItem(
                product_id=product.id,
                quantity=qty,
                unit_price=unit_price,  # price snapshot at time of order
            )
        )

    # 6. Build order
    order = Order(
        customer_id=payload.customer_id,
        status=OrderStatus.PENDING,
        total_price=round(total_price, 2),
        notes=payload.notes,
        items=order_items,
    )
    db.add(order)

    try:
        db.commit()
        db.refresh(order)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order creation failed due to a database constraint violation.",
        )

    # Reload with full relationships for response serialization
    return get_order(db, order.id)


def update_order_status(db: Session, order_id: int, payload: OrderStatusUpdate) -> Order:
    order = get_order(db, order_id)
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return get_order(db, order_id)


def delete_order(db: Session, order_id: int) -> None:
    """
    Deleting an order restores all product stock atomically.
    """
    order = get_order(db, order_id)

    # Restore stock for every item in the order
    for item in order.items:
        product = db.get(Product, item.product_id)
        if product:
            product.quantity += item.quantity  # stock restoration

    try:
        db.delete(order)  # cascades to order_items via relationship
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order deletion failed.",
        )
