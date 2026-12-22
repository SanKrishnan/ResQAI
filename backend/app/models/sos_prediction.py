"""
SOS Prediction Model.

Stores AI-generated emergency severity,
resource demand and response recommendations.
"""

import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    String,
    Integer,
    Float,
    DateTime,
    ForeignKey,
    JSON,
    Text,
)

from app.database import Base


def _now():
    return datetime.now(timezone.utc)


class SOSPrediction(Base):

    __tablename__ = "sos_predictions"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    # Associated SOS request
    sos_request_id = Column(
        String(36),
        ForeignKey("sos_requests.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )

    # Emergency severity
    severity = Column(
        String(20),
        nullable=False,
    )

    severity_score = Column(
        Integer,
        nullable=False,
    )

    escalation_risk = Column(
        String(20),
        nullable=False,
    )

    # Estimated response time
    estimated_response_time_minutes = Column(
        Integer,
        nullable=False,
    )

    # Predicted resource requirements
    food_kits_required = Column(
        Float,
        default=0,
        nullable=False,
    )

    water_litres_required = Column(
        Float,
        default=0,
        nullable=False,
    )

    medical_kits_required = Column(
        Float,
        default=0,
        nullable=False,
    )

    # AI recommendations and risk factors
    risk_factors = Column(
        JSON,
        nullable=True,
    )

    recommended_actions = Column(
        JSON,
        nullable=True,
    )

    prediction_basis = Column(
        Text,
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        default=_now,
        nullable=False,
    )