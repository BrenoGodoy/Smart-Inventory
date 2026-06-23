from fastapi import APIRouter

from app.api import (
    auth,
    categories,
    dashboard,
    products,
    stock_movements,
    users,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(categories.router)
api_router.include_router(products.router)
api_router.include_router(stock_movements.router)
api_router.include_router(dashboard.router)
