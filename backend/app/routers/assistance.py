"""
app/routers/assistance.py
──────────────────────────
Emergency assistance endpoints:
  POST /api/assistance           – submit a new request
  GET  /api/assistance           – list own requests
  GET  /api/assistance/{id}      – get a specific request
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.emergency import (
    EmergencyRequestCreate,
    EmergencyRequestListResponse,
    EmergencyRequestResponse,
)
from app.services.emergency_service import (
    create_emergency_request,
    get_request_by_id,
    get_user_requests,
)

router = APIRouter(prefix="/api/assistance", tags=["Emergency Assistance"])


@router.post(
    "",
    response_model=EmergencyRequestResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Submit an emergency assistance request",
)
def submit_request(
    data: EmergencyRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Submit a new emergency assistance request.

    **Request types:** `rescue` | `medical` | `food` | `water` | `shelter`

    The request is created with **pending** status.
    Provide GPS coordinates and/or a text address to help responders locate you.
    """
    req = create_emergency_request(db, current_user.id, data)
    return req


@router.get(
    "",
    response_model=EmergencyRequestListResponse,
    summary="List your emergency requests",
)
def list_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Returns all emergency assistance requests submitted by the authenticated user."""
    total, items = get_user_requests(db, current_user.id)
    return EmergencyRequestListResponse(total=total, requests=items)


@router.get(
    "/{request_id}",
    response_model=EmergencyRequestResponse,
    summary="Get details of a specific request",
)
def get_request(
    request_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Returns the full details of an emergency request.
    Returns 404 if the request does not exist or belongs to another user.
    """
    req = get_request_by_id(db, current_user.id, request_id)
    if req is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Emergency request not found.",
        )
    return req
