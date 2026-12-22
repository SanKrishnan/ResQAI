"""
app/routers/auth.py
────────────────────
Authentication endpoints:
  POST /api/auth/register  – create a new account
  POST /api/auth/login     – obtain a JWT
  GET  /api/auth/me        – return the logged-in user (protected)
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.user import (
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
)
from app.services.auth_service import (
    create_access_token,
    verify_password,
)
from app.services.user_service import create_user, get_user_by_email
from app.services.activity_service import log_activity

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account",
)
def register(data: UserRegisterRequest, db: Session = Depends(get_db)):
    """
    Create a new user account.

    - **full_name**: minimum 2 characters
    - **email**: must be unique across the platform
    - **password**: minimum 8 characters
    - **phone_number**: optional
    """
    try:
        user = create_user(db, data)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )
    return user


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Login and obtain a JWT access token",
)
def login(data: UserLoginRequest, db: Session = Depends(get_db)):
    """
    Authenticate with email and password.
    Returns a **Bearer** JWT token valid for
    `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` minutes (default: 60).

    Use the token in the `Authorization: Bearer <token>` header for
    all protected endpoints.
    """
    user = get_user_by_email(db, data.email)

    if user is None or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated.",
        )

    token = create_access_token(user.id)

    # Log the login — never store the token itself
    log_activity(
        db,
        user_id=user.id,
        action="login",
        description="User logged in successfully.",
    )
    db.commit()

    return TokenResponse(
        access_token=token,
        expires_in=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get the currently authenticated user",
)
def get_me(current_user: User = Depends(get_current_user)):
    """
    Returns the profile of the user identified by the Bearer token.
    Requires a valid JWT in the `Authorization` header.
    """
    return current_user
