"""
API endpoints for Missing Person Management.
"""

from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.models.missing_person import (
    MissingPerson,
    SurvivorRecord,
    PersonMatchRecord,
)

from app.schemas.missing_person import (
    MissingPersonCreate,
    MissingPersonResponse,
    SurvivorCreate,
    SurvivorResponse,
    PersonMatchResponse,
    MatchStatusUpdate,
)

from app.services.missing_person_service import (
    create_missing_person,
    get_all_missing_persons,
    get_missing_person,
    create_survivor,
    get_all_survivors,
    find_possible_matches,
)


router = APIRouter(
    prefix="/api/missing-persons",
    tags=["Missing Person Management"],
)


# 1. Register a missing person
@router.post("/", response_model=MissingPersonResponse, status_code=201)
def register_missing_person(
    data: MissingPersonCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_missing_person(db, data, current_user.id)


# 2. View all missing persons
@router.get("/", response_model=List[MissingPersonResponse])
def list_missing_persons(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_all_missing_persons(db)


# 3. View a particular missing person
@router.get("/{person_id}", response_model=MissingPersonResponse)
def view_missing_person(
    person_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    person = get_missing_person(db, person_id)

    if not person:
        raise HTTPException(
            status_code=404,
            detail="Missing person not found."
        )

    return person


# 4. Register a rescued survivor
@router.post("/survivors/", response_model=SurvivorResponse, status_code=201)
def register_survivor(
    data: SurvivorCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_survivor(db, data, current_user.id)


# 5. View all survivor records
@router.get("/survivors/", response_model=List[SurvivorResponse])
def list_survivors(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_all_survivors(db)


# 6. Find possible matches
@router.post("/matches/{missing_person_id}", response_model=List[PersonMatchResponse])
def find_matches(
    missing_person_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return find_possible_matches(db, missing_person_id)

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )


# 7. View matches for a missing person
@router.get("/matches/{missing_person_id}", response_model=List[PersonMatchResponse])
def view_matches(
    missing_person_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(PersonMatchRecord)
        .filter(
            PersonMatchRecord.missing_person_id == missing_person_id
        )
        .order_by(PersonMatchRecord.confidence_score.desc())
        .all()
    )


# 8. Confirm or reject a possible match
@router.patch("/matches/{match_id}/status", response_model=PersonMatchResponse)
def update_match_status(
    match_id: str,
    data: MatchStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    match = (
        db.query(PersonMatchRecord)
        .filter(PersonMatchRecord.id == match_id)
        .with_for_update()
        .first()
    )

    if not match:
        raise HTTPException(
            status_code=404,
            detail="Match record not found."
        )

    if match.match_status != "pending":
        raise HTTPException(
            status_code=400,
            detail="This match has already been reviewed."
        )

    if data.match_status == "confirmed":
        missing = (
            db.query(MissingPerson)
            .filter(MissingPerson.id == match.missing_person_id)
            .with_for_update()
            .first()
        )

        survivor = (
            db.query(SurvivorRecord)
            .filter(SurvivorRecord.id == match.survivor_id)
            .with_for_update()
            .first()
        )

        if not missing or not survivor:
            raise HTTPException(
                status_code=404,
                detail="Related person record not found."
            )

        if missing.status != "missing" or survivor.status == "reunited":
            raise HTTPException(
                status_code=400,
                detail="These records are no longer available for matching."
            )

        missing.status = "found"
        survivor.status = "verified"

    match.match_status = data.match_status
    match.notes = data.notes or match.notes

    db.commit()
    db.refresh(match)

    return match