"""
app/schemas/notification.py
────────────────────────────
Pydantic models for Notifications and NotificationPreferences.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel


# ── Notification ──────────────────────────────────────────────────────────────

class NotificationResponse(BaseModel):
    id: str
    title: str
    message: str
    notification_type: str
    is_read: bool
    created_at: datetime
    read_at: Optional[datetime]

    model_config = {"from_attributes": True}


class NotificationListResponse(BaseModel):
    total: int
    notifications: List[NotificationResponse]


# ── Preferences ───────────────────────────────────────────────────────────────

class NotificationPreferenceResponse(BaseModel):
    id: str
    email_notifications: bool
    sms_notifications: bool
    push_notifications: bool
    emergency_alerts: bool
    system_updates: bool
    request_status_updates: bool
    updated_at: datetime

    model_config = {"from_attributes": True}


class NotificationPreferenceUpdateRequest(BaseModel):
    email_notifications: Optional[bool] = None
    sms_notifications: Optional[bool] = None
    push_notifications: Optional[bool] = None
    emergency_alerts: Optional[bool] = None
    system_updates: Optional[bool] = None
    request_status_updates: Optional[bool] = None
