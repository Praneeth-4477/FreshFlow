from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String

from app.models.base import BaseModel


class FoodBatch(BaseModel):
    __tablename__ = "food_batches"

    batch_code = Column(String(50), unique=True, nullable=False, index=True)
    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    origin = Column(String(150), nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    unit_price = Column(Float, nullable=False)
    production_time = Column(DateTime(timezone=True), nullable=False)
    expiry_time = Column(DateTime(timezone=True), nullable=False)
    status = Column(String(30), nullable=False, default="AVAILABLE") # AVAILABLE, RESERVED, IN_TRANSIT, EXPIRED, WASTED, SOLD
