from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.product import Product, ProductStatus


class ProductRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, product_id: int) -> Product | None:
        return self.db.scalar(
            select(Product)
            .options(joinedload(Product.category))
            .where(Product.id == product_id)
        )

    def get_by_sku(self, sku: str) -> Product | None:
        return self.db.scalar(select(Product).where(Product.sku == sku))

    def list(
        self,
        category_id: int | None = None,
        status: ProductStatus | None = None,
        low_stock: bool | None = None,
        search: str | None = None,
    ) -> list[Product]:
        stmt = select(Product).options(joinedload(Product.category))

        if category_id is not None:
            stmt = stmt.where(Product.category_id == category_id)
        if status is not None:
            stmt = stmt.where(Product.status == status)
        if low_stock:
            stmt = stmt.where(Product.quantity <= Product.min_stock)
        if search:
            like = f"%{search.lower()}%"
            stmt = stmt.where(
                (Product.name.ilike(like)) | (Product.sku.ilike(like))
            )

        stmt = stmt.order_by(Product.name)
        return list(self.db.scalars(stmt).unique())

    def create(self, product: Product) -> Product:
        self.db.add(product)
        self.db.commit()
        self.db.refresh(product)
        return product

    def save(self, product: Product) -> Product:
        self.db.commit()
        self.db.refresh(product)
        return product

    def delete(self, product: Product) -> None:
        self.db.delete(product)
        self.db.commit()
