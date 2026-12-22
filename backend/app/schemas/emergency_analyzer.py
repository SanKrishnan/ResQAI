from pydantic import BaseModel
from typing import Optional, List, Dict


class DatasetSummaryResponse(BaseModel):
    total_events: int
    disaster_types: Dict[str, int]
    minimum_magnitude: float
    maximum_magnitude: float
    population_year: int
    exposure_radius_km: float


class InfrastructureAnalysisResponse(BaseModel):
    hospital_count: int
    clinic_count: int
    school_count: int
    fire_station_count: int
    total_facilities: int
    infrastructure_status: str
    assessment_note: str


class AccessibilityAnalysisResponse(BaseModel):
    road_density: Optional[float] = None
    road_connectivity: Optional[float] = None
    highway_distance: Optional[float] = None
    road_data_available: bool
    accessibility_status: str
    assessment_note: str


class WeatherAnalysisResponse(BaseModel):
    temperature: Optional[float] = None
    rainfall: Optional[float] = None
    wind_speed: Optional[float] = None
    humidity: Optional[float] = None
    weather_score: Optional[float] = None
    weather_data_available: bool
    weather_status: str
    assessment_note: str


class EventAnalysisResponse(BaseModel):
    event_id: str
    event_name: str
    event_type: str
    event_date: str

    magnitude: float
    depth_km: float
    latitude: float
    longitude: float

    exposed_population: float
    population_within: float
    population_year: int
    exposure_radius_km: float

    hospital_count: int
    clinic_count: int
    school_count: int
    fire_station_count: int

    magnitude_score: float
    depth_score: float
    population_score: float

    impact_score: float
    severity: str

    road_analysis: Dict[str, Optional[float]]

    infrastructure_analysis: Optional[
        InfrastructureAnalysisResponse
    ] = None

    accessibility_analysis: Optional[
        AccessibilityAnalysisResponse
    ] = None

    weather_analysis: Optional[
        WeatherAnalysisResponse
    ] = None

    recommendations: List[str]

    scoring_method: str


class PrioritizedEventsResponse(BaseModel):
    total_returned: int
    events: List[EventAnalysisResponse]