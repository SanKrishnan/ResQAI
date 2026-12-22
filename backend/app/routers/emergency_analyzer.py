
from fastapi import APIRouter, HTTPException, Query

from app.services.emergency_analyzer_service import (
    get_dataset_summary,
    analyze_event,
    get_prioritized_events,
    get_disaster_map_locations
)

from app.schemas.emergency_analyzer import (
    DatasetSummaryResponse,
    EventAnalysisResponse,
    PrioritizedEventsResponse
)

router = APIRouter(
    prefix="/api/emergency-analyzer",
    tags=["Emergency Response Analyzer"]
)


@router.get(
    "/summary",
    response_model=DatasetSummaryResponse
)
def dataset_summary():
    try:
        return get_dataset_summary()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get(
    "/events/{event_id}",
    response_model=EventAnalysisResponse
)
def analyze_disaster_event(event_id: str):
    result = analyze_event(event_id)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Disaster event not found."
        )

    return result


@router.get(
    "/prioritized",
    response_model=PrioritizedEventsResponse
)
def prioritized_events(
    limit: int = Query(default=10, ge=1, le=100)
):
    try:
        results = get_prioritized_events(limit)

        return {
            "total_returned": len(results),
            "events": results
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/map-locations")
def disaster_map_locations():
    """
    Return all disaster locations for the interactive map.
    """
    try:
        return get_disaster_map_locations()

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )   