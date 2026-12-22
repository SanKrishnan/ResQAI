
"""
Database operations for public SOS requests.
Includes duplicate prevention, AI prediction
and resource recommendation generation.
"""

import logging
from typing import List, Optional, Tuple
from datetime import datetime, timezone

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.sos import SOSRequest
from app.schemas.sos import SOSCreate

from app.services.sos_prediction_service import generate_sos_prediction

from app.services.sos_resource_recommendation_service import (
    generate_sos_resource_recommendations,
)

logger = logging.getLogger(__name__)


# ============================================================
# CREATE SOS REQUEST WITH DUPLICATE PREVENTION
# ============================================================

def create_sos_request(
    db: Session,
    data: SOSCreate
) -> Tuple[SOSRequest, bool]:

    try:

        # STEP 1: Check existing request
        if data.client_request_id:

            existing_request = (
                db.query(SOSRequest)
                .filter(
                    SOSRequest.client_request_id == data.client_request_id
                )
                .first()
            )

            if existing_request:

                logger.info(
                    "Duplicate SOS detected: %s",
                    existing_request.id,
                )

                return existing_request, False

        # STEP 2: Create new request
        request = SOSRequest(
            client_request_id=data.client_request_id,
            citizen_name=data.citizen_name,
            contact_phone=data.contact_phone,
            emergency_type=data.emergency_type,
            description=data.description,
            location_address=data.location_address,
            latitude=data.latitude,
            longitude=data.longitude,
            people_affected=data.people_affected,
            status="pending",
        )

        db.add(request)
        db.commit()
        db.refresh(request)

        logger.info(
            "New SOS created successfully: %s",
            request.id,
        )

        return request, True

    except IntegrityError:

        db.rollback()

        # STEP 3: Handle simultaneous duplicate requests
        if data.client_request_id:

            existing_request = (
                db.query(SOSRequest)
                .filter(
                    SOSRequest.client_request_id == data.client_request_id
                )
                .first()
            )

            if existing_request:

                logger.info(
                    "Concurrent duplicate SOS detected: %s",
                    existing_request.id,
                )

                return existing_request, False

        raise

    except Exception:

        db.rollback()

        logger.exception(
            "Failed to create SOS request."
        )

        raise


# ============================================================
# GET ALL SOS REQUESTS
# ============================================================

def get_all_sos_requests(
    db: Session
) -> List[SOSRequest]:

    return (
        db.query(SOSRequest)
        .order_by(SOSRequest.created_at.desc())
        .all()
    )


# ============================================================
# GET SOS BY ID
# ============================================================

def get_sos_by_id(
    db: Session,
    sos_id: str
) -> Optional[SOSRequest]:

    return (
        db.query(SOSRequest)
        .filter(SOSRequest.id == sos_id)
        .first()
    )


# ============================================================
# UPDATE SOS STATUS
# ============================================================

def update_sos_status(
    db: Session,
    sos_id: str,
    new_status: str
) -> Optional[SOSRequest]:

    request = get_sos_by_id(db, sos_id)

    if request is None:
        return None

    if request.status != "pending":
        raise ValueError(
            "Only pending SOS requests can be accepted or rejected."
        )

    now = datetime.now(timezone.utc)

    request.status = new_status
    request.updated_at = now

    try:

        if new_status == "accepted":

            request.accepted_at = now

            # Generate AI severity prediction
            generate_sos_prediction(
                db=db,
                sos_request_id=request.id,
            )

            db.commit()
            db.refresh(request)

            # Generate resource recommendations
            if (
                request.latitude is not None
                and request.longitude is not None
            ):

                try:

                    generate_sos_resource_recommendations(
                        db=db,
                        sos_request_id=request.id,
                    )

                    logger.info(
                        "Resource recommendations generated for SOS %s",
                        request.id,
                    )

                except Exception:

                    db.rollback()

                    logger.exception(
                        "Resource recommendation failed for SOS %s",
                        request.id,
                    )

            else:

                logger.warning(
                    "SOS %s has no coordinates. "
                    "Resource recommendations skipped.",
                    request.id,
                )

        else:

            db.commit()

        db.refresh(request)

        return request

    except Exception:

        db.rollback()

        logger.exception(
            "Failed to update SOS status for %s",
            sos_id,
        )

        raise
