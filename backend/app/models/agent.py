from sqlalchemy import Column, DateTime, Float, String

from app.models.base import BaseModel, utc_now


class AgentState(BaseModel):
    __tablename__ = "agents"

    name = Column(String(100), unique=True, nullable=False, index=True)
    role = Column(String(100), nullable=False)
    status = Column(String(30), nullable=False, default="ACTIVE") # IDLE, ACTIVE, EVALUATING, ERROR
    confidence = Column(Float, nullable=False, default=95.0)
    current_task = Column(String(255), nullable=False)
    last_evaluation = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    last_result = Column(String(255), nullable=True)
