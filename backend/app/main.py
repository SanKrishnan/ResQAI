"""
Application entry-point.
Creates all database tables on startup and registers all routers.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine

# Register all database models
import app.models  # noqa: F401

from app.routers import (
    auth,
    users,
    notifications,
    assistance,
    history,
    warehouse,
    resource_allocation,
      missing_person,
      volunteer,
      emergency_analyzer,
      hospital,
      translation,
      sos,
      sos_resource_recommendation,
       sos_resource_delivery,
)

# Create database tables
Base.metadata.create_all(bind=engine)

# App instance
app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "REST API for the AI-Powered Emergency Response Intelligence Platform.\n\n"
        "## Modules\n"
        "- **Authentication** – register, login, JWT-protected routes\n"
        "- **User Profile** – view and update your profile\n"
        "- **Notifications** – manage notifications and preferences\n"
        "- **Emergency Assistance** – submit and track help requests\n"
        "- **Activity History** – audit trail of your actions\n"
        "- **Warehouse Management** – manage warehouses and resource inventory\n"
        "- **Resource Allocation** – Allocate the resouces\n"
        "- **Missing Person Management** – register missing persons, "
"record survivors and identify possible matches\n"
        "- **Volunteer Skill Matching** – volunteer registration, "
"skill-based matching, location-based matching and task assignments\n"
        "- **Emergency Analyzer** – Analayze the emergency situations\n"
        "- **Hospital Capacity Monitoring** – hospital registration, "
"bed availability, ICU capacity and capacity history\n"
    ),
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(notifications.router)
app.include_router(assistance.router)
app.include_router(history.router)
app.include_router(warehouse.router)
app.include_router(resource_allocation.router)
app.include_router(missing_person.router)
app.include_router(volunteer.router)
app.include_router(emergency_analyzer.router)
app.include_router(hospital.router)
app.include_router(translation.router)
app.include_router(sos.router)
app.include_router(sos_resource_recommendation.router)
app.include_router(sos_resource_delivery.router)

# Health endpoints
@app.get("/", tags=["Health"])
def home():
    return {
        "message": "AI Disaster Management Backend is Running!",
        "status": "success",
        "project": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "docs": "http://127.0.0.1:8000/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "message": "Backend is working properly",
    }