from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.stock_movement import MovementType
from app.models.user import User
from app.schemas.stock_movement import StockMovementCreate, StockMovementRead
from app.services.stock_movement import StockMovementService

router = APIRouter(prefix="/stock-movements", tags=["stock-movements"])


@router.get("", response_model=list[StockMovementRead])
def list_movements(
    product_id: int | None = Query(default=None),
    type: MovementType | None = Query(default=None),
    limit: int | None = Query(default=None, ge=1, le=500),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return StockMovementService(db).list(
        product_id=product_id, movement_type=type, limit=limit
    )


@router.post("", response_model=StockMovementRead, status_code=status.HTTP_201_CREATED)
def create_movement(
    payload: StockMovementCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return StockMovementService(db).create(payload)
