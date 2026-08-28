from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String

from app.models.base import BaseModel


class Shipment(BaseModel):
    __tablename__ = "shipments"

    shipment_code = Column(String(50), unique=True, nullable=False, index=True)
    source_location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    destination_location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    batch_id = Column(String(36), ForeignKey("food_batches.id"), nullable=True)
    quantity = Column(Integer, nullable=False)
    status = Column(String(30), nullable=False, default="PLANNED") # PLANNED, PENDING_APPROVAL, APPROVED, IN_TRANSIT, DELAYED, DELIVERED, CANCELLED
    departure_time = Column(DateTime(timezone=True), nullable=True)
    estimated_arrival_time = Column(DateTime(timezone=True), nullable=True)
    actual_arrival_time = Column(DateTime(timezone=True), nullable=True)
    transport_cost = Column(Float, nullable=False, default=0.0)
    delay_hours = Column(Float, nullable=False, default=0.0)
