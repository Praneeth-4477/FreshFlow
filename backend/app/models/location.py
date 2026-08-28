from sqlalchemy import Column, Float, Integer, String

from app.models.base import BaseModel


class Location(BaseModel):
    __tablename__ = "locations"

    name = Column(String(100), nullable=False, index=True)
    location_type = Column(String(50), nullable=False) # WAREHOUSE, DISTRIBUTION_CENTER, STORE, RESTAURANT, CAFETERIA, FOOD_BANK
    city = Column(String(100), nullable=False)
    address = Column(String(255), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    capacity = Column(Integer, nullable=False, default=10000)
    status = Column(String(30), nullable=False, default="HEALTHY") # HEALTHY, WATCH, AT_RISK, CRITICAL
