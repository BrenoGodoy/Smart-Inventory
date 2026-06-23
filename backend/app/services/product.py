from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError
from app.models.product import Product, ProductStatus
from app.repositories.category import CategoryRepository
from app.repositories.product import ProductRepository
from app.schemas.product import ProductCreate, ProductUpdate


class ProductService:
    def __init__(self, db: Session):
        self.repo = ProductRepository(db)
        self.category_repo = CategoryRepository(db)

    def list(
        self,
        category_id: int | None = None,
        status: ProductStatus | None = None,
        low_stock: bool | None = None,
        search: str | None = None,
    ) -> list[Product]:
        return self.repo.list(
            category_id=category_id, status=status, low_stock=low_stock, search=search
        )

    def get(self, product_id: int) -> Product:
        product = self.repo.get_by_id(product_id)
        if not product:
            raise NotFoundError("Product not found")
        return product

    def _ensure_category(self, category_id: int) -> None:
        if not self.category_repo.get_by_id(category_id):
            raise NotFoundError("Category not found")

    def create(self, data: ProductCreate) -> Product:
        self._ensure_category(data.category_id)
        if self.repo.get_by_sku(data.sku):
            raise ConflictError("A product with this SKU already exists")
        product = Product(
            name=data.name,
            sku=data.sku,
            category_id=data.category_id,
            cost_price=data.cost_price,
            sale_price=data.sale_price,
            quantity=data.quantity,
            min_stock=data.min_stock,
            status=data.status,
        )
        return self.repo.create(product)

    def update(self, product_id: int, data: ProductUpdate) -> Product:
        product = self.get(product_id)

        if data.sku and data.sku != product.sku:
            if self.repo.get_by_sku(data.sku):
                raise ConflictError("A product with this SKU already exists")
            product.sku = data.sku
        if data.category_id is not None and data.category_id != product.category_id:
            self._ensure_category(data.category_id)
            product.category_id = data.category_id
        if data.name is not None:
            product.name = data.name
        if data.cost_price is not None:
            product.cost_price = data.cost_price
        if data.sale_price is not None:
            product.sale_price = data.sale_price
        if data.min_stock is not None:
            product.min_stock = data.min_stock
        if data.status is not None:
            product.status = data.status

        return self.repo.save(product)

    def delete(self, product_id: int) -> None:
        product = self.get(product_id)
        self.repo.delete(product)
