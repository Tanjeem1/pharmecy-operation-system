from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Branch, Order, OrderItem, Product
from app.schemas import OrderCreate, OrderOut, THANK_YOU_MESSAGE

router = APIRouter(tags=["orders"])


@router.post("/orders", response_model=OrderOut)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)) -> OrderOut:
    branch = db.scalar(select(Branch).where(Branch.slug == payload.branch_slug))
    if branch is None:
        raise HTTPException(status_code=404, detail="Branch not found")

    # Merge duplicate lines for the same product into one quantity.
    quantities: dict[int, int] = {}
    for item in payload.items:
        quantities[item.product_id] = quantities.get(item.product_id, 0) + item.quantity

    products = db.scalars(
        select(Product).where(Product.id.in_(list(quantities)))
    ).all()
    by_id = {product.id: product for product in products}

    if len(by_id) != len(quantities):
        raise HTTPException(status_code=400, detail="One or more products were not found")

    for product_id, quantity in quantities.items():
        product = by_id[product_id]
        if product.branch_id != branch.id:
            raise HTTPException(
                status_code=400,
                detail=f"{product.name} is not sold at the {branch.name} branch",
            )
        if quantity > 99:
            raise HTTPException(
                status_code=400,
                detail=f"Maximum 99 of {product.name} per order",
            )

    order = Order(
        branch_id=branch.id,
        customer_name=payload.customer_name,
        address=payload.address,
        mobile=payload.mobile,
        status="new",
    )
    db.add(order)
    db.flush()

    for product_id, quantity in quantities.items():
        product = by_id[product_id]
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=product.id,
                quantity=quantity,
                unit_price_bdt=product.price_bdt,
                product_name=product.name,
            )
        )

    db.commit()
    db.refresh(order)
    return OrderOut(ok=True, order_id=order.id, message=THANK_YOU_MESSAGE)
