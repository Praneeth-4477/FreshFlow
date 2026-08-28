from sqlalchemy import Column, ForeignKey, Integer, String, Text

from app.models.base import BaseModel


class Simulation(BaseModel):
    __tablename__ = "simulations"

    scenario_name = Column(String(150), nullable=False)
    disruption_type = Column(String(50), nullable=False, default="NONE")
    product_id = Column(String(36), ForeignKey("products.id"), nullable=True)
    source_location_id = Column(String(36), ForeignKey("locations.id"), nullable=True)
    destination_location_id = Column(String(36), ForeignKey("locations.id"), nullable=True)
    baseline_json = Column(Text, nullable=False) # JSON metrics
    ai_plan_json = Column(Text, nullable=False)
    alternative_json = Column(Text, nullable=False)
    trajectory_72h_json = Column(Text, nullable=False) # Time-series JSON array


class SimulationEvent(BaseModel):
    __tablename__ = "simulation_events"

    simulation_id = Column(String(36), ForeignKey("simulations.id"), nullable=False)
    timestep_hour = Column(Integer, nullable=False) # 0, 6, 12, 24, 48, 72
    event_type = Column(String(50), nullable=False)
    description = Column(String(255), nullable=False)
