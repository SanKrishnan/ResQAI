"""
app/routers/history.py
───────────────────────
User activity and history endpoints:
  GET /api/history               – full activity log
  GET /api/history/{request_id}  – activity for a specific emergency request
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.activity import ActivityListResponse, ActivityResponse
from app.services.activity_service import (
    get_activity_by_request_id,
    get_user_activities,
)

router = APIRouter(prefix="/api/history", tags=["Activity History"])


@router.get(
    "",
    response_model=ActivityListResponse,
    summary="View your full activity history",
)
def list_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Returns all recorded activity for the authenticated user,
    sorted newest first.
    """
    total, items = get_user_activities(db, current_user.id)
    return ActivityListResponse(total=total, activities=items)


@router.get(
    "/{request_id}",
    response_model=ActivityListResponse,
    summary="View activity for a specific emergency request",
)
def get_request_history(
    request_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Returns all activity entries associated with a specific emergency request.
    Returns 404 if no activity is found or the request belongs to another user.
    """
    items = get_activity_by_request_id(db, current_user.id, request_id)
    if items is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No activity found for this request.",
        )
    return ActivityListResponse(total=len(items), activities=items)
