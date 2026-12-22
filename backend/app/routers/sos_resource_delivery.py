"""
API endpoints for SOS Resource Delivery Tracking.
Admin-only access.
"""

from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import require_admin

from app.models.user import User

from app.schemas.sos_resource_delivery import (
    SOSResourceDeliveryCreate,
    SOSResourceDeliveryUpdate,
    SOSResourceDeliveryResponse,
)

from app.services.sos_resource_delivery_service import (
    create_delivery,
    get_deliveries_by_sos,
    update_delivery_status,
)


router = APIRouter(
    prefix="/api/sos-deliveries",
    tags=["SOS Resource Delivery Tracking"],
)


# -----------------------------------------
# 1. Create delivery record
# -----------------------------------------

@router.post(
    "/create",
    response_model=SOSResourceDeliveryResponse,
)
def create_sos_delivery(
    data: SOSResourceDeliveryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    try:
        return create_delivery(
            db=db,
            recommendation_id=data.recommendation_id,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )


# -----------------------------------------
# 2. Get deliveries for an SOS request
# -----------------------------------------

@router.get(
    "/request/{sos_request_id}",
    response_model=List[SOSResourceDeliveryResponse],
)
def get_sos_deliveries(
    sos_request_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    return get_deliveries_by_sos(
        db=db,
        sos_request_id=sos_request_id,
    )


# -----------------------------------------
# 3. Update delivery status
# -----------------------------------------

@router.patch(
    "/{delivery_id}/status",
    response_model=SOSResourceDeliveryResponse,
)
def update_sos_delivery(
    delivery_id: str,
    data: SOSResourceDeliveryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    try:
        return update_delivery_status(
            db=db,
            delivery_id=delivery_id,
            new_status=data.status,
            delivery_person=data.delivery_person,
            delivery_phone=data.delivery_phone,
            vehicle_number=data.vehicle_number,
            dispatch_notes=data.dispatch_notes,
            received_by=data.received_by,
            delivery_notes=data.delivery_notes,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )