from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.product import Product
from app.repositories.stock_movement import StockMovementRepository
from app.schemas.dashboard import CategoryStock, DashboardSummary


class DashboardService:
    def __init__(self, db: Session):
        self.db = db
        self.movement_repo = StockMovementRepository(db)

    def get_summary(self, recent_limit: int = 10) -> DashboardSummary:
        total_products = self.db.scalar(select(func.count(Product.id))) or 0
        total_categories = self.db.scalar(select(func.count(Category.id))) or 0

        low_stock_count = (
            self.db.scalar(
                select(func.count(Product.id)).where(
                    Product.quantity <= Product.min_stock
                )
            )
            or 0
        )

        total_stock_value = self.db.scalar(
            select(func.coalesce(func.sum(Product.quantity * Product.cost_price), 0))
        ) or Decimal("0")

        category_rows = self.db.execute(
            select(
                Category.id,
                Category.name,
                func.coalesce(func.sum(Product.quantity), 0),
                func.coalesce(func.sum(Product.quantity * Product.cost_price), 0),
            )
            .select_from(Category)
            .outerjoin(Product, Product.category_id == Category.id)
            .group_by(Category.id, Category.name)
            .order_by(Category.name)
        ).all()

        stock_by_category = [
            CategoryStock(
                category_id=row[0],
                category_name=row[1],
                total_quantity=int(row[2]),
                total_value=Decimal(row[3]),
            )
            for row in category_rows
        ]

        recent_movements = self.movement_repo.list(limit=recent_limit)

        return DashboardSummary(
            total_products=int(total_products),
            low_stock_count=int(low_stock_count),
            total_stock_value=Decimal(total_stock_value),
            total_categories=int(total_categories),
            recent_movements=recent_movements,
            stock_by_category=stock_by_category,
        )
