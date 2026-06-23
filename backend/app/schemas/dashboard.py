from decimal import Decimal

from pydantic import BaseModel

from app.schemas.stock_movement import StockMovementRead


class CategoryStock(BaseModel):
    category_id: int
    category_name: str
    total_quantity: int
    total_value: Decimal


class DashboardSummary(BaseModel):
    total_products: int
    low_stock_count: int
    total_stock_value: Decimal
    total_categories: int
    recent_movements: list[StockMovementRead]
    stock_by_category: list[CategoryStock]
