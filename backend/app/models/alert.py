from sqlalchemy import Boolean, Column, ForeignKey, String

from app.models.base import BaseModel


class Alert(BaseModel):
    __tablename__ = "alerts"

    severity = Column(String(20), nullable=False, default="INFO") # CRITICAL, HIGH, MEDIUM, INFO
    title = Column(String(150), nullable=False)
    description = Column(String(255), nullable=False)
    location_id = Column(String(36), ForeignKey("locations.id"), nullable=True)
    product_id = Column(String(36), ForeignKey("products.id"), nullable=True)
    decision_id = Column(String(36), ForeignKey("ai_decisions.id"), nullable=True)
    acknowledged = Column(Boolean, nullable=False, default=False)
