"""
Registers all database models.
"""

from app.models.user import User
from app.models.notification import Notification, NotificationPreference
from app.models.emergency import EmergencyAssistanceRequest
from app.models.activity import UserActivity
from app.models.warehouse import Warehouse, WarehouseInventory
from app.models.resource_allocation import ResourceAllocation
from app.models.disaster_resource_demand import DisasterResourceDemand
from app.models.sos import SOSRequest
from app.models.sos_prediction import SOSPrediction
from app.models.missing_person import (
    MissingPerson,
    SurvivorRecord,
    PersonMatchRecord,
)

from app.models.volunteer import (
    Volunteer,
    VolunteerAssignment,
)
from app.models.sos_resource_recommendation import (
    SOSResourceRecommendation,
)
from app.models.sos_resource_delivery import SOSResourceDelivery


__all__ = [
    "User",
    "Notification",
    "NotificationPreference",
    "EmergencyAssistanceRequest",
    "UserActivity",
    "Warehouse",
    "WarehouseInventory",
    "ResourceAllocation",
    "MissingPerson",
    "SurvivorRecord",
    "PersonMatchRecord",
    "Volunteer",
    "VolunteerAssignment",
    "ResourceAllocation",
    "DisasterResourceDemand",
    "SOSRequest",
    "SOSPrediction",
    "SOSResourceRecommendation",
    "SOSResourceDelivery",
]