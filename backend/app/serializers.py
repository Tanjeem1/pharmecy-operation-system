from app.models import Product
from app.schemas import ProductOut


def product_to_out(product: Product) -> ProductOut:
    return ProductOut(
        id=product.id,
        branch_id=product.branch_id,
        branch_slug=product.branch.slug,
        branch_name=product.branch.name,
        name=product.name,
        description=product.description,
        used_for=product.used_for,
        price_bdt=product.price_bdt,
        image_url=product.image_url,
    )
