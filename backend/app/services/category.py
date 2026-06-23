from sqlalchemy.orm import Session

from app.core.exceptions import BusinessRuleError, ConflictError, NotFoundError
from app.models.category import Category
from app.repositories.category import CategoryRepository
from app.schemas.category import CategoryCreate, CategoryUpdate


class CategoryService:
    def __init__(self, db: Session):
        self.repo = CategoryRepository(db)

    def list(self) -> list[Category]:
        return self.repo.list()

    def get(self, category_id: int) -> Category:
        category = self.repo.get_by_id(category_id)
        if not category:
            raise NotFoundError("Category not found")
        return category

    def create(self, data: CategoryCreate) -> Category:
        if self.repo.get_by_name(data.name):
            raise ConflictError("A category with this name already exists")
        category = Category(name=data.name, description=data.description)
        return self.repo.create(category)

    def update(self, category_id: int, data: CategoryUpdate) -> Category:
        category = self.get(category_id)
        if data.name and data.name != category.name:
            if self.repo.get_by_name(data.name):
                raise ConflictError("A category with this name already exists")
            category.name = data.name
        if data.description is not None:
            category.description = data.description
        return self.repo.update(category)

    def delete(self, category_id: int) -> None:
        category = self.get(category_id)
        if category.products:
            raise BusinessRuleError(
                "Cannot delete a category that still has products assigned"
            )
        self.repo.delete(category)
