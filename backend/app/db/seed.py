"""Seed the database with an admin user, categories, products and movements.

Run with:  python -m app.db.seed
The script is idempotent: it skips records that already exist.
"""
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.category import Category
from app.models.product import Product, ProductStatus
from app.models.stock_movement import MovementType, StockMovement
from app.models.user import User


def seed_admin(db: Session) -> None:
    existing = db.scalar(select(User).where(User.email == settings.FIRST_ADMIN_EMAIL))
    if existing:
        print(f"Admin user already exists: {existing.email}")
        return
    admin = User(
        name=settings.FIRST_ADMIN_NAME,
        email=settings.FIRST_ADMIN_EMAIL,
        hashed_password=hash_password(settings.FIRST_ADMIN_PASSWORD),
        is_active=True,
        is_admin=True,
    )
    db.add(admin)
    db.commit()
    print(f"Created admin user: {admin.email}")


def seed_categories(db: Session) -> dict[str, Category]:
    data = [
        ("Electronics", "Phones, laptops and accessories"),
        ("Office Supplies", "Stationery and office essentials"),
        ("Groceries", "Food and beverages"),
        ("Tools", "Hand tools and hardware"),
    ]
    result: dict[str, Category] = {}
    for name, description in data:
        category = db.scalar(select(Category).where(Category.name == name))
        if not category:
            category = Category(name=name, description=description)
            db.add(category)
            db.commit()
            db.refresh(category)
            print(f"Created category: {name}")
        result[name] = category
    return result


def seed_products(db: Session, categories: dict[str, Category]) -> dict[str, Product]:
    data = [
        # name, sku, category, cost, sale, qty, min_stock, status
        ("Wireless Mouse", "ELEC-001", "Electronics", "8.50", "19.90", 40, 10, ProductStatus.ACTIVE),
        ("USB-C Charger", "ELEC-002", "Electronics", "12.00", "29.90", 8, 10, ProductStatus.ACTIVE),
        ("Notebook A5", "OFF-001", "Office Supplies", "1.20", "3.50", 120, 30, ProductStatus.ACTIVE),
        ("Ballpoint Pen Pack", "OFF-002", "Office Supplies", "2.00", "5.90", 5, 20, ProductStatus.ACTIVE),
        ("Ground Coffee 500g", "GRO-001", "Groceries", "4.50", "9.90", 60, 15, ProductStatus.ACTIVE),
        ("Mineral Water 1.5L", "GRO-002", "Groceries", "0.40", "1.20", 200, 50, ProductStatus.ACTIVE),
        ("Screwdriver Set", "TOOL-001", "Tools", "9.00", "24.90", 3, 5, ProductStatus.ACTIVE),
        ("Measuring Tape 5m", "TOOL-002", "Tools", "3.20", "8.90", 0, 5, ProductStatus.INACTIVE),
    ]
    result: dict[str, Product] = {}
    for name, sku, cat_name, cost, sale, qty, min_stock, status in data:
        product = db.scalar(select(Product).where(Product.sku == sku))
        if not product:
            product = Product(
                name=name,
                sku=sku,
                category_id=categories[cat_name].id,
                cost_price=Decimal(cost),
                sale_price=Decimal(sale),
                quantity=qty,
                min_stock=min_stock,
                status=status,
            )
            db.add(product)
            db.commit()
            db.refresh(product)
            print(f"Created product: {name} ({sku})")
        result[sku] = product
    return result


def seed_movements(db: Session, products: dict[str, Product]) -> None:
    if db.scalar(select(StockMovement).limit(1)):
        print("Stock movements already exist, skipping")
        return
    movements = [
        ("ELEC-001", MovementType.INBOUND, 50, "Initial purchase"),
        ("ELEC-001", MovementType.OUTBOUND, 10, "Sale order #1001"),
        ("OFF-001", MovementType.INBOUND, 150, "Supplier restock"),
        ("OFF-001", MovementType.OUTBOUND, 30, "Internal usage"),
        ("GRO-002", MovementType.INBOUND, 200, "Initial purchase"),
        ("GRO-001", MovementType.OUTBOUND, 5, "Sale order #1002"),
    ]
    for sku, mtype, qty, reason in movements:
        product = products.get(sku)
        if not product:
            continue
        movement = StockMovement(
            product_id=product.id, type=mtype, quantity=qty, reason=reason
        )
        db.add(movement)
    db.commit()
    print(f"Created {len(movements)} stock movements")


def run() -> None:
    db = SessionLocal()
    try:
        seed_admin(db)
        categories = seed_categories(db)
        products = seed_products(db, categories)
        seed_movements(db, products)
        print("Seed completed successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    run()
