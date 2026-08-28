from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String

from app.models.base import BaseModel, utc_now


class DemandHistory(BaseModel):
    __tablename__ = "demand_history"

    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    date = Column(String(10), nullable=False) # YYYY-MM-DD
    quantity_sold = Column(Integer, nullable=False, default=0)
    source = Column(String(50), nullable=False, default="POS")


class DemandForecast(BaseModel):
    __tablename__ = "demand_forecasts"

    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    forecast_time = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    predicted_daily_demand = Column(Float, nullable=False, default=100.0)
    confidence = Column(Float, nullable=False, default=90.0)
    data_freshness = Column(String(50), nullable=False, default="LIVE")
    method = Column(String(50), nullable=False, default="MOVING_AVERAGE") # MOVING_AVERAGE, SEASONAL, EVENT_ADJUSTED, FALLBACK
    assumption = Column(String(255), nullable=True)
