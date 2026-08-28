from sqlalchemy import Column, DateTime, String, Text

from app.models.base import BaseModel, utc_now


class SystemEvent(BaseModel):
    __tablename__ = "system_events"

    event_type = Column(String(50), nullable=False, index=True) # INVENTORY_UPDATED, DECISION_CREATED, SHIPMENT_UPDATED, CHAOS_TRIGGERED, etc.
    agent_name = Column(String(100), nullable=False, default="System")
    message = Column(String(255), nullable=False)
    timestamp = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    metadata_json = Column(Text, nullable=True)
