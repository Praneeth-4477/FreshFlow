from sqlalchemy import Column, Float, Integer

from app.models.base import BaseModel


class ImpactMetric(BaseModel):
    __tablename__ = "impact_metrics"

    food_waste_prevented_kg = Column(Float, nullable=False, default=0.0)
    cost_saved_inr = Column(Float, nullable=False, default=0.0)
    stockouts_prevented = Column(Integer, nullable=False, default=0)
    revenue_recovered_discounts_inr = Column(Float, nullable=False, default=0.0)
    unnecessary_shipments_avoided = Column(Integer, nullable=False, default=0)
    co2_emissions_avoided_kg = Column(Float, nullable=False, default=0.0)
    ai_impact_score = Column(Float, nullable=False, default=94.0)
