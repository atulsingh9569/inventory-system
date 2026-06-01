from datetime import datetime
from pydantic import BaseModel, Field, field_validator


class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, examples=["Wireless Keyboard"])
    sku: str = Field(..., min_length=1, max_length=100, examples=["WKB-001"])
    description: str | None = Field(None, max_length=2000)
    price: float = Field(..., gt=0, examples=[29.99])
    quantity: int = Field(..., ge=0, examples=[100])

    @field_validator("sku")
    @classmethod
    def sku_uppercase(cls, v: str) -> str:
        return v.strip().upper()

    @field_validator("name")
    @classmethod
    def name_strip(cls, v: str) -> str:
        return v.strip()


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    """All fields optional for partial updates."""
    name: str | None = Field(None, min_length=1, max_length=255)
    sku: str | None = Field(None, min_length=1, max_length=100)
    description: str | None = None
    price: float | None = Field(None, gt=0)
    quantity: int | None = Field(None, ge=0)

    @field_validator("sku")
    @classmethod
    def sku_uppercase(cls, v: str | None) -> str | None:
        return v.strip().upper() if v else v

    @field_validator("name")
    @classmethod
    def name_strip(cls, v: str | None) -> str | None:
        return v.strip() if v else v


class ProductResponse(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
