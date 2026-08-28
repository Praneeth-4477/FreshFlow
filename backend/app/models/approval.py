from sqlalchemy import Column, DateTime, ForeignKey, String

from app.models.base import BaseModel


class Approval(BaseModel):
    __tablename__ = "approvals"

    decision_id = Column(String(36), ForeignKey("ai_decisions.id"), nullable=False)
    status = Column(String(30), nullable=False, default="PENDING") # PENDING, APPROVED, REJECTED, MODIFIED
    requested_by = Column(String(100), nullable=False, default="AI Orchestrator")
    approved_by = Column(String(100), nullable=True)
    comments = Column(String(255), nullable=True)
    approved_at = Column(DateTime(timezone=True), nullable=True)
