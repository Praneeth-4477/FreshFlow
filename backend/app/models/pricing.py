from sqlalchemy import Column, Float, ForeignKey, Integer, String

from app.models.base import BaseModel


class PricingRecommendation(BaseModel):
    __tablename__ = "pricing_recommendations"

    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    batch_id = Column(String(36), ForeignKey("food_batches.id"), nullable=False)
    location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    current_price = Column(Float, nullable=False)
    recommended_markdown_pct = Column(Float, nullable=False)
    recommended_price = Column(Float, nullable=False)
    expected_sell_through_pct = Column(Float, nullable=False)
    expected_waste_without_discount = Column(Integer, nullable=False)
    expected_waste_with_discount = Column(Integer, nullable=False)
    expected_revenue_recovered = Column(Float, nullable=False)
    confidence = Column(Float, nullable=False, default=90.0)
