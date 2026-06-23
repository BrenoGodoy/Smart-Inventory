from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError
from app.core.security import hash_password
from app.models.user import User
from app.repositories.user import UserRepository
from app.schemas.user import UserCreate


class UserService:
    def __init__(self, db: Session):
        self.repo = UserRepository(db)

    def list(self) -> list[User]:
        return self.repo.list()

    def create(self, data: UserCreate) -> User:
        if self.repo.get_by_email(data.email):
            raise ConflictError("A user with this email already exists")
        user = User(
            name=data.name,
            email=data.email,
            hashed_password=hash_password(data.password),
            is_admin=data.is_admin,
        )
        return self.repo.create(user)
