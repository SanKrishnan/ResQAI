"""
Business logic for Missing Person Management.
"""

from difflib import SequenceMatcher

from sqlalchemy.orm import Session

from app.models.missing_person import (
    MissingPerson,
    SurvivorRecord,
    PersonMatchRecord,
)

from app.schemas.missing_person import (
    MissingPersonCreate,
    SurvivorCreate,
)


# 1. Register a missing person
def create_missing_person(
    db: Session,
    data: MissingPersonCreate,
    user_id: str
):
    person = MissingPerson(
        **data.model_dump(),
        registered_by_user_id=user_id,
        status="missing"
    )

    db.add(person)
    db.commit()
    db.refresh(person)

    return person


# 2. Get all missing persons
def get_all_missing_persons(db: Session):
    return (
        db.query(MissingPerson)
        .order_by(MissingPerson.created_at.desc())
        .all()
    )


# 3. Get a missing person by ID
def get_missing_person(db: Session, person_id: str):
    return (
        db.query(MissingPerson)
        .filter(MissingPerson.id == person_id)
        .first()
    )


# 4. Register a rescued survivor
def create_survivor(
    db: Session,
    data: SurvivorCreate,
    user_id: str
):
    survivor = SurvivorRecord(
        **data.model_dump(),
        registered_by_user_id=user_id,
        status="identified"
    )

    db.add(survivor)
    db.commit()
    db.refresh(survivor)

    return survivor


# 5. Get all survivor records
def get_all_survivors(db: Session):
    return (
        db.query(SurvivorRecord)
        .order_by(SurvivorRecord.created_at.desc())
        .all()
    )


# 6. Compare two text values
def text_similarity(value1, value2):
    if not value1 or not value2:
        return None

    value1 = value1.strip().lower()
    value2 = value2.strip().lower()

    if not value1 or not value2:
        return None

    return SequenceMatcher(None, value1, value2).ratio() * 100


# 7. Calculate possible match confidence
def calculate_match_score(missing, survivor):
    comparisons = []

    # Name comparison: 35%
    name_score = text_similarity(
        missing.full_name,
        survivor.full_name
    )

    if name_score is not None:
        comparisons.append((name_score, 35))

    # Age comparison: 20%
    if missing.age is not None and survivor.estimated_age is not None:
        age_difference = abs(
            missing.age - survivor.estimated_age
        )

        age_score = max(0, 100 - age_difference * 10)
        comparisons.append((age_score, 20))

    # Gender comparison: 10%
    if missing.gender and survivor.gender:
        gender_score = (
            100
            if missing.gender.strip().lower()
            == survivor.gender.strip().lower()
            else 0
        )
        comparisons.append((gender_score, 10))

    # Identifying marks comparison: 20%
    marks_score = text_similarity(
        missing.identifying_marks,
        survivor.identifying_marks
    )

    if marks_score is not None:
        comparisons.append((marks_score, 20))

    # Physical description comparison: 15%
    description_score = text_similarity(
        missing.physical_description,
        survivor.physical_description
    )

    if description_score is not None:
        comparisons.append((description_score, 15))

    if not comparisons:
        return 0

    total_weight = sum(weight for _, weight in comparisons)

    weighted_score = sum(
        score * weight
        for score, weight in comparisons
    )

    return round(weighted_score / total_weight, 2)


# 8. Find possible survivor matches
def find_possible_matches(db: Session, missing_person_id: str):

    missing = get_missing_person(db, missing_person_id)

    if not missing:
        raise ValueError("Missing person not found.")

    if missing.status != "missing":
        raise ValueError("This person is no longer marked as missing.")

    survivors = (
        db.query(SurvivorRecord)
        .filter(SurvivorRecord.status != "reunited")
        .all()
    )

    possible_matches = []

    for survivor in survivors:

        score = calculate_match_score(missing, survivor)

        # Only suggest candidates with a score of 35 or above
        if score < 35:
            continue

        existing_match = (
            db.query(PersonMatchRecord)
            .filter(
                PersonMatchRecord.missing_person_id == missing.id,
                PersonMatchRecord.survivor_id == survivor.id
            )
            .first()
        )

        if existing_match:
            existing_match.confidence_score = score
            possible_matches.append(existing_match)
        else:
            match = PersonMatchRecord(
                missing_person_id=missing.id,
                survivor_id=survivor.id,
                confidence_score=score,
                match_status="pending",
                notes="Automatically suggested. Requires human verification."
            )

            db.add(match)
            possible_matches.append(match)

    db.commit()

    for match in possible_matches:
        db.refresh(match)

    return possible_matches