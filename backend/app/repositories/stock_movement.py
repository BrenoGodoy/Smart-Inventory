from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.stock_movement import MovementType, StockMovement


class StockMovementRepository:
    def __init__(self, db: Session):
        self.db = db

    def list(
        self,
        product_id: int | None = None,
        movement_type: MovementType | None = None,
        limit: int | None = None,
    ) -> list[StockMovement]:
        stmt = (
            select(StockMovement)
            .options(joinedload(StockMovement.product))
            .order_by(StockMovement.created_at.desc(), StockMovement.id.desc())
        )
        if product_id is not None:
            stmt = stmt.where(StockMovement.product_id == product_id)
        if movement_type is not None:
            stmt = stmt.where(StockMovement.type == movement_type)
        if limit is not None:
            stmt = stmt.limit(limit)
        return list(self.db.scalars(stmt).unique())

    def add(self, movement: StockMovement) -> StockMovement:
        self.db.add(movement)
        return movement
