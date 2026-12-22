"""
app/schemas/activity.py
───────────────────────
Pydantic models for UserActivity / history.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel


class ActivityResponse(BaseModel):
    id: str
    action: str
    description: Optional[str]
    emergency_request_id: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class ActivityListResponse(BaseModel):
    total: int
    activities: List[ActivityResponse]
