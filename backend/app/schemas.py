import re

from pydantic import BaseModel, Field, field_validator

THANK_YOU_MESSAGE = (
    "Thank you, we will contact you in the next 10 minutes"
)


class BranchOut(BaseModel):
    id: int
    name: str
    slug: str
    location: str
    is_main: bool

    model_config = {"from_attributes": True}

    @field_validator("is_main", mode="before")
    @classmethod
    def _int_to_bool(cls, value: object) -> bool:
        if isinstance(value, bool):
            return value
        return bool(value)


class ProductOut(BaseModel):
    id: int
    branch_id: int
    branch_slug: str
    branch_name: str
    name: str
    description: str
    used_for: str
    price_bdt: int
    image_url: str

    model_config = {"from_attributes": True}


class OrderItemIn(BaseModel):
    product_id: int
    quantity: int = Field(ge=1, le=99)


class OrderCreate(BaseModel):
    branch_slug: str = Field(min_length=2, max_length=40)
    customer_name: str = Field(min_length=2, max_length=120)
    address: str = Field(min_length=5, max_length=400)
    mobile: str = Field(min_length=10, max_length=20)
    items: list[OrderItemIn] = Field(min_length=1)

    @field_validator("customer_name", "address")
    @classmethod
    def _strip_text(cls, value: str) -> str:
        cleaned = " ".join(value.split())
        if not cleaned:
            raise ValueError("This field cannot be empty")
        return cleaned

    @field_validator("mobile")
    @classmethod
    def _mobile(cls, value: str) -> str:
        digits = re.sub(r"\D", "", value)
        if len(digits) < 10 or len(digits) > 14:
            raise ValueError("Enter a valid mobile number")
        return digits


class OrderOut(BaseModel):
    ok: bool
    order_id: int
    message: str
