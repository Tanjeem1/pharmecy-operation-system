from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Branch, Product
from app.schemas import BranchOut, ProductOut
from app.serializers import product_to_out

router = APIRouter(tags=["branches"])


@router.get("/branches", response_model=list[BranchOut])
def list_branches(db: Session = Depends(get_db)) -> list[Branch]:
    branches = db.scalars(
        select(Branch).order_by(Branch.is_main.desc(), Branch.id.asc())
    ).all()
    return list(branches)


@router.get("/branches/{slug}", response_model=BranchOut)
def get_branch(slug: str, db: Session = Depends(get_db)) -> Branch:
    branch = db.scalar(select(Branch).where(Branch.slug == slug))
    if branch is None:
        raise HTTPException(status_code=404, detail="Branch not found")
    return branch


@router.get("/branches/{slug}/products", response_model=list[ProductOut])
def list_branch_products(slug: str, db: Session = Depends(get_db)) -> list[ProductOut]:
    branch = db.scalar(select(Branch).where(Branch.slug == slug))
    if branch is None:
        raise HTTPException(status_code=404, detail="Branch not found")
    products = db.scalars(
        select(Product)
        .options(selectinload(Product.branch))
        .where(Product.branch_id == branch.id)
        .order_by(Product.name.asc())
    ).all()
    return [product_to_out(product) for product in products]
