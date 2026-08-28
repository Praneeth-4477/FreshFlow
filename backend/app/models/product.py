from sqlalchemy import Boolean, Column, Float, Integer, String

from app.models.base import BaseModel


class Product(BaseModel):
    __tablename__ = "products"

    sku = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(150), nullable=False)
    category = Column(String(50), nullable=False) # Dairy, Bakery, Produce, Grains
    unit = Column(String(20), nullable=False, default="units")
    base_price = Column(Float, nullable=False)
    default_shelf_life_hours = Column(Integer, nullable=False, default=72)
    temperature_sensitive = Column(Boolean, nullable=False, default=True)
    required_temperature = Column(Float, nullable=True, default=4.0) # Celsius
