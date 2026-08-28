from sqlalchemy import Column, DateTime, ForeignKey, Integer, String

from app.models.base import BaseModel, utc_now


class Inventory(BaseModel):
    __tablename__ = "inventory"

    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    available_quantity = Column(Integer, nullable=False, default=0)
    reserved_quantity = Column(Integer, nullable=False, default=0)
    safety_stock = Column(Integer, nullable=False, default=50)
    last_counted_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
