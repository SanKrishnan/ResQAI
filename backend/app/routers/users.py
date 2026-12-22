"""
app/routers/users.py
─────────────────────
User profile endpoints:
  GET /api/users/profile  – view own profile
  PUT /api/users/profile  – update own profile
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.user import UserProfileUpdateRequest, UserResponse
from app.services.user_service import update_user_profile

router = APIRouter(prefix="/api/users", tags=["User Profile"])


@router.get(
    "/profile",
    response_model=UserResponse,
    summary="View your profile",
)
def view_profile(current_user: User = Depends(get_current_user)):
    """
    Returns the full profile of the currently authenticated user.
    """
    return current_user


@router.put(
    "/profile",
    response_model=UserResponse,
    summary="Update your profile",
)
def update_profile(
    data: UserProfileUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update profile fields. Only provided fields are changed.

    - **full_name**: optional, minimum 2 characters
    - **phone_number**: optional
    """
    return update_user_profile(db, current_user, data)
