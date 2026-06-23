from sqlalchemy.orm import Session

from app.core.exceptions import BusinessRuleError, NotFoundError
from app.models.stock_movement import MovementType, StockMovement
from app.repositories.product import ProductRepository
from app.repositories.stock_movement import StockMovementRepository
from app.schemas.stock_movement import StockMovementCreate


class StockMovementService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = StockMovementRepository(db)
        self.product_repo = ProductRepository(db)

    def list(
        self,
        product_id: int | None = None,
        movement_type: MovementType | None = None,
        limit: int | None = None,
    ) -> list[StockMovement]:
        return self.repo.list(
            product_id=product_id, movement_type=movement_type, limit=limit
        )

    def create(self, data: StockMovementCreate) -> StockMovement:
        product = self.product_repo.get_by_id(data.product_id)
        if not product:
            raise NotFoundError("Product not found")

        # Business rule: inbound increases stock, outbound decreases it.
        if data.type == MovementType.OUTBOUND:
            if data.quantity > product.quantity:
                raise BusinessRuleError(
                    "Outbound quantity cannot exceed the available stock "
                    f"({product.quantity})"
                )
            product.quantity -= data.quantity
        else:
            product.quantity += data.quantity

        movement = StockMovement(
            product_id=product.id,
            type=data.type,
            quantity=data.quantity,
            reason=data.reason,
        )
        self.repo.add(movement)
        self.db.commit()
        self.db.refresh(movement)
        return movement
