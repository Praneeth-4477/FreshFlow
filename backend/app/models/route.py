from sqlalchemy import Column, Float, ForeignKey, Integer, String

from app.models.base import BaseModel


class TransportRoute(BaseModel):
    __tablename__ = "transport_routes"

    source_location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    destination_location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    distance_km = Column(Float, nullable=False)
    estimated_transport_hours = Column(Float, nullable=False)
    transport_cost = Column(Float, nullable=False)
    vehicle_capacity = Column(Integer, nullable=False, default=1000)
    status = Column(String(30), nullable=False, default="AVAILABLE") # AVAILABLE, DELAYED, BLOCKED
