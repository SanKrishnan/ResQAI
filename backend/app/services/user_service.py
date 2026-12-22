"""
app/services/user_service.py
─────────────────────────────
Database operations for user registration, lookup and profile updates.
"""

from typing import Optional

from sqlalchemy.orm import Session

from app.models.user import User
from app.models.notification import NotificationPreference
from app.schemas.user import UserRegisterRequest, UserProfileUpdateRequest
from app.services.auth_service import hash_password
from app.services.activity_service import log_activity


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.query(User).filter(User.email == email.lower()).first()


def get_user_by_id(db: Session, user_id: str) -> Optional[User]:
    return db.query(User).filter(User.id == user_id).first()


def create_user(db: Session, data: UserRegisterRequest) -> User:
    """
    Create a new user with a hashed password.
    Also seeds default notification preferences.
    Raises ValueError if the email is already registered.
    """
    if get_user_by_email(db, data.email):
        raise ValueError("An account with this email already exists.")

    user = User(
    full_name=data.full_name,
    email=data.email.lower(),
    hashed_password=hash_password(data.password),
    phone_number=data.phone_number,
    role="user",
)
    db.add(user)
    db.flush()  # get user.id before committing

    # Seed default notification preferences
    prefs = NotificationPreference(user_id=user.id)
    db.add(prefs)

    # Log registration — part of the same transaction as the user row
    log_activity(
        db,
        user_id=user.id,
        action="registered",
        description=f"New account created with email '{user.email}'.",
    )

    db.commit()
    db.refresh(user)
    return user


def update_user_profile(db: Session, user: User, data: UserProfileUpdateRequest) -> User:
    """Apply partial profile updates (only provided fields are changed)."""
    if data.full_name is not None:
        user.full_name = data.full_name
    if data.phone_number is not None:
        user.phone_number = data.phone_number
    db.commit()
    db.refresh(user)

    # Log after a successful commit — only fields that actually changed
    changed = []
    if data.full_name is not None:
        changed.append("full_name")
    if data.phone_number is not None:
        changed.append("phone_number")
    fields = ", ".join(changed) if changed else "no fields"
    log_activity(
        db,
        user_id=user.id,
        action="updated_profile",
        description=f"Profile updated: {fields}.",
    )
    db.commit()

    return user
