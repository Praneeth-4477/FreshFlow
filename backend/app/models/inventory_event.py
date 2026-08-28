from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text

from app.models.base import BaseModel, utc_now


class InventoryEvent(BaseModel):
    __tablename__ = "inventory_events"

    batch_id = Column(String(36), ForeignKey("food_batches.id"), nullable=True)
    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    event_type = Column(String(50), nullable=False) # RECEIVED, SALE, TRANSFER_OUT, TRANSFER_IN, WASTE, EXPIRY, RESERVATION, RELEASE, ADJUSTMENT, DISCOUNT_SALE
    quantity_change = Column(Integer, nullable=False)
    timestamp = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    reference_type = Column(String(50), nullable=True) # SHIPMENT, DECISION, SALE_ORDER
    reference_id = Column(String(36), nullable=True)
    reason = Column(String(255), nullable=True)
    metadata_json = Column(Text, nullable=True)
