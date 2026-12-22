"""
API endpoints for SOS Smart Resource Recommendations.
Admin-only access.
"""

from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import require_admin

from app.models.user import User
from app.models.sos_resource_recommendation import (
    SOSResourceRecommendation,
)

from app.schemas.sos_resource_recommendation import (
    SOSResourceRecommendationResponse,
    SOSResourceRecommendationResult,
    SOSResourceApprovalRequest,
)

from app.services.sos_resource_recommendation_service import (
    generate_sos_resource_recommendations,
    approve_sos_resource_recommendation,
)


router = APIRouter(
    prefix="/api/sos-resource-recommendations",
    tags=["SOS Smart Resource Allocation"],
)


# --------------------------------------------------
# 1. Generate warehouse recommendations
# --------------------------------------------------

@router.post(
    "/generate/{sos_request_id}",
    response_model=SOSResourceRecommendationResult,
)
def generate_recommendations(
    sos_request_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    try:

        return generate_sos_resource_recommendations(
            db=db,
            sos_request_id=sos_request_id,
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error),
        )


# --------------------------------------------------
# 2. Get recommendations for an SOS request
# --------------------------------------------------

@router.get(
    "/request/{sos_request_id}",
    response_model=List[SOSResourceRecommendationResponse],
)
def get_sos_recommendations(
    sos_request_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    return (
        db.query(SOSResourceRecommendation)
        .filter(
            SOSResourceRecommendation.sos_request_id
            == sos_request_id
        )
        .order_by(
            SOSResourceRecommendation.distance_km.asc()
        )
        .all()
    )


# --------------------------------------------------
# 3. Admin approves a recommendation
# --------------------------------------------------

@router.patch(
    "/{recommendation_id}/approve",
    response_model=SOSResourceRecommendationResponse,
)
def approve_recommendation(
    recommendation_id: str,
    approval_data: SOSResourceApprovalRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    try:

        return approve_sos_resource_recommendation(
            db=db,
            recommendation_id=recommendation_id,
            admin=current_user,
            admin_notes=approval_data.admin_notes,
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error),
        )