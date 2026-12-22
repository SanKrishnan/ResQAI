"""
app/dependencies/auth.py
─────────────────────────
FastAPI dependency that extracts and validates the Bearer JWT from
the Authorization header, then returns the current authenticated User.

Usage in a router:
    from app.dependencies.auth import get_current_user
    ...
    @router.get("/protected")
    def protected(current_user: User = Depends(get_current_user)):
        ...
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.services.auth_service import decode_access_token
from app.services.user_service import get_user_by_id

_bearer = HTTPBearer(auto_error=True)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
    db: Session = Depends(get_db),
) -> User:
    """
    Dependency that:
    1. Reads the Bearer token from the Authorization header.
    2. Decodes and validates the JWT.
    3. Loads the user from the database.
    4. Raises 401 for any failure (invalid token, expired, user not found).
    """
    token = credentials.credentials
    user_id = decode_access_token(token)

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token. Please log in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = get_user_by_id(db, user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated.",
        )

    return user
def require_admin(
    current_user: User = Depends(get_current_user),
) -> User:
    """
    Allow access only to active administrator accounts.
    """

    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )

    return current_user
