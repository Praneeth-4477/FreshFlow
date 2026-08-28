from sqlalchemy import Boolean, Column, Float, ForeignKey, Integer, String, Text

from app.models.base import BaseModel


class AIDecision(BaseModel):
    __tablename__ = "ai_decisions"

    product_id = Column(String(36), ForeignKey("products.id"), nullable=False)
    batch_id = Column(String(36), ForeignKey("food_batches.id"), nullable=True)
    source_location_id = Column(String(36), ForeignKey("locations.id"), nullable=True)
    destination_location_id = Column(String(36), ForeignKey("locations.id"), nullable=False)
    action = Column(String(30), nullable=False) # REDISTRIBUTE, PRIORITIZE_SHIPMENT, DISCOUNT, REORDER, HOLD
    quantity = Column(Integer, nullable=False, default=0)
    urgency_score = Column(Float, nullable=False, default=50.0) # 0-100
    wastage_risk = Column(Float, nullable=False, default=0.0)
    stockout_risk = Column(Float, nullable=False, default=0.0)
    confidence = Column(Float, nullable=False, default=90.0)
    overall_score = Column(Float, nullable=False, default=80.0)
    reason = Column(String(255), nullable=False)
    summary = Column(Text, nullable=False) # Human-readable explanation
    predicted_outcome = Column(Text, nullable=True)
    status = Column(String(30), nullable=False, default="PENDING_APPROVAL") # PENDING_APPROVAL, APPROVED, REJECTED, EXECUTED, INVALIDATED, EXPIRED
    requires_approval = Column(Boolean, nullable=False, default=False)
    stale_data_issue = Column(Boolean, nullable=False, default=False)


class DecisionFactor(BaseModel):
    __tablename__ = "decision_factors"

    decision_id = Column(String(36), ForeignKey("ai_decisions.id"), nullable=False)
    factor_name = Column(String(100), nullable=False)
    score = Column(Float, nullable=False, default=0.0)
    weight = Column(Float, nullable=False, default=1.0)
    reason = Column(String(255), nullable=True)


class AlternativeAction(BaseModel):
    __tablename__ = "alternative_actions"

    decision_id = Column(String(36), ForeignKey("ai_decisions.id"), nullable=False)
    option_key = Column(String(5), nullable=False) # A, B, C
    action = Column(String(30), nullable=False)
    title = Column(String(150), nullable=False)
    expected_waste = Column(Integer, nullable=False)
    stockout_risk = Column(Float, nullable=False)
    cost_impact = Column(Float, nullable=False)
    is_ai_selected = Column(Boolean, nullable=False, default=False)
    reason = Column(Text, nullable=False)
