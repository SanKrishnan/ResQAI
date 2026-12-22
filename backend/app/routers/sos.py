
"""
Public SOS submission, admin SOS management,
and WorldPop population reference endpoints.
"""

import logging

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)

from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import require_admin

from app.models.user import User
from app.models.sos_prediction import SOSPrediction

from app.schemas.sos import (
    SOSCreate,
    SOSResponse,
    SOSListResponse,
    SOSStatusUpdate,
    SOSPredictionResponse,
)

from app.services.sos_service import (
    create_sos_request,
    get_all_sos_requests,
    get_sos_by_id,
    update_sos_status,
)

from app.services.notification_service import (
    notify_admins_of_new_sos,
)

from app.services.worldpop_service import (
    get_nearest_population,
)


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/sos",
    tags=["SOS Emergency"],
)


# ============================================================
# PUBLIC ENDPOINT: WORLDPOP POPULATION REFERENCE
# Citizens do not need to log in.
# ============================================================

@router.get("/population/reference")
def get_population_reference(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
):
    """
    Retrieve the nearest WorldPop-derived historical
    population reference for the supplied GPS coordinates.

    This reference is not an exact current population count.
    """

    try:

        result = get_nearest_population(
            latitude=latitude,
            longitude=longitude,
        )

        return result

    except FileNotFoundError:

        logger.exception(
            "WorldPop dataset file not found."
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Population dataset is unavailable.",
        )

    except ValueError as exc:

        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        )

    except Exception:

        logger.exception(
            "WorldPop population lookup failed."
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to retrieve population reference.",
        )


# ============================================================
# PUBLIC ENDPOINT: SUBMIT SOS
# Citizens do not need to log in.
# ============================================================

@router.post(
    "",
    response_model=SOSResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_sos(
    data: SOSCreate,
    db: Session = Depends(get_db),
):

    try:

        # Create a new SOS or retrieve an existing duplicate.
        # is_new is True only when a new database record
        # was created.

        sos_request, is_new = create_sos_request(
            db,
            data,
        )

        # Notify admins only for genuinely new SOS requests.

        if is_new:

            try:

                notify_admins_of_new_sos(
                    db,
                    sos_request,
                )

                logger.info(
                    "Admin notifications processed for new SOS: %s",
                    sos_request.id,
                )

            except Exception:

                # The SOS has already been committed.
                # Notification failure must not undo the SOS.

                db.rollback()

                logger.exception(
                    "Admin notification failed for SOS: %s",
                    sos_request.id,
                )

        else:

            logger.info(
                "Duplicate SOS returned without notification: %s",
                sos_request.id,
            )

        return sos_request

    except Exception:

        db.rollback()

        logger.exception(
            "Failed to submit SOS request."
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to process SOS request.",
        )


# ============================================================
# ADMIN ENDPOINT: LIST ALL SOS REQUESTS
# ============================================================

@router.get(
    "",
    response_model=SOSListResponse,
)
def list_sos_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    requests = get_all_sos_requests(db)

    return SOSListResponse(
        total=len(requests),
        requests=requests,
    )


# ============================================================
# ADMIN ENDPOINT: ACCEPT OR REJECT SOS
# ============================================================

@router.patch(
    "/{sos_id}/status",
    response_model=SOSResponse,
)
def change_sos_status(
    sos_id: str,
    data: SOSStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    try:

        request = update_sos_status(
            db,
            sos_id,
            data.status,
        )

    except ValueError as exc:

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )

    if request is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SOS request not found.",
        )

    return request


# ============================================================
# ADMIN ENDPOINT: GET SOS AI PREDICTION
# ============================================================

@router.get(
    "/{sos_id}/prediction",
    response_model=SOSPredictionResponse,
)
def get_sos_prediction(
    sos_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):

    sos_request = get_sos_by_id(
        db,
        sos_id,
    )

    if sos_request is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="SOS request not found.",
        )

    prediction = (
        db.query(SOSPrediction)
        .filter(
            SOSPrediction.sos_request_id == sos_id
        )
        .first()
    )

    if prediction is None:

        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="AI prediction not found for this SOS request.",
        )

    return prediction
