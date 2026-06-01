from datetime import datetime
from pydantic import BaseModel, Field, model_validator
from app.models.order import OrderStatus
from app.schemas.product import ProductResponse
from app.schemas.customer import CustomerResponse


# ── Order Item ────────────────────────────────────────────────────────────────

class OrderItemCreate(BaseModel):
    product_id: int = Field(..., gt=0)
    quantity: int = Field(..., gt=0, examples=[2])


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: float
    subtotal: float
    product: ProductResponse

    model_config = {"from_attributes": True}


# ── Order ─────────────────────────────────────────────────────────────────────

class OrderCreate(BaseModel):
    customer_id: int = Field(..., gt=0)
    items: list[OrderItemCreate] = Field(..., min_length=1)
    notes: str | None = Field(None, max_length=1000)

    @model_validator(mode="after")
    def no_duplicate_products(self) -> "OrderCreate":
        product_ids = [item.product_id for item in self.items]
        if len(product_ids) != len(set(product_ids)):
            raise ValueError("Duplicate product_id entries in order items — combine quantities instead.")
        return self


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderResponse(BaseModel):
    id: int
    customer_id: int
    status: OrderStatus
    total_price: float
    notes: str | None
    created_at: datetime
    updated_at: datetime
    customer: CustomerResponse
    items: list[OrderItemResponse]

    model_config = {"from_attributes": True}


# ── Dashboard ─────────────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_products: int
    total_customers: int
    total_orders: int
    low_stock_products: int
    low_stock_items: list[dict]  # [{id, name, sku, quantity}]
    revenue_total: float
    pending_orders: int
