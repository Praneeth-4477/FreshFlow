from sqlalchemy import Boolean, Column, Float, ForeignKey, String

from app.models.base import BaseModel


class DataQualityIssue(BaseModel):
    __tablename__ = "data_quality_issues"

    location_id = Column(String(36), ForeignKey("locations.id"), nullable=True)
    product_id = Column(String(36), ForeignKey("products.id"), nullable=True)
    issue_type = Column(String(50), nullable=False) # STALE_DEMAND, MISSING_TELEMETRY, SENSOR_DELAY
    description = Column(String(255), nullable=False)
    fallback_model_used = Column(String(100), nullable=False, default="7-Day Moving Average")
    confidence_penalty_pct = Column(Float, nullable=False, default=15.0)
    is_active = Column(Boolean, nullable=False, default=True)
