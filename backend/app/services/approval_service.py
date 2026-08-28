from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.decision import AIDecision
from app.models.approval import Approval
from app.models.event import SystemEvent
from app.services.logistics_service import LogisticsService

class ApprovalService:
    @staticmethod
    def approve_decision(db: Session, decision_id: str, approved_by: str = "Commander") -> AIDecision:
        decision = db.query(AIDecision).filter(AIDecision.id == decision_id).first()
        if not decision:
            raise ValueError(f"Decision {decision_id} not found")

        # Database Transaction
        try:
            decision.status = "APPROVED"
            decision.requires_approval = False

            approval = db.query(Approval).filter(Approval.decision_id == decision_id).first()
            if not approval:
                approval = Approval(
                    decision_id=decision_id,
                    status="APPROVED",
                    approved_by=approved_by,
                    comments="Action approved via Command Center API",
                    approved_at=datetime.now(timezone.utc)
                )
                db.add(approval)
            else:
                approval.status = "APPROVED"
                approval.approved_by = approved_by
                approval.approved_at = datetime.now(timezone.utc)

            # If action is REDISTRIBUTE, create Shipment and reserve inventory
            if decision.action == "REDISTRIBUTE" and decision.source_location_id and decision.destination_location_id:
                LogisticsService.create_shipment(
                    db=db,
                    source_id=decision.source_location_id,
                    destination_id=decision.destination_location_id,
                    product_id=decision.product_id,
                    quantity=decision.quantity,
                    batch_id=decision.batch_id
                )

            # Emit System Event
            event = SystemEvent(
                event_type="ACTION_APPROVED",
                agent_name="Approval Service",
                message=f"Action APPROVED for Decision {decision_id} ({decision.action} {decision.quantity} units)."
            )
            db.add(event)

            db.commit()
            db.refresh(decision)
            return decision

        except Exception:
            db.rollback()
            raise

    @staticmethod
    def reject_decision(db: Session, decision_id: str, comments: str = "Rejected by Commander") -> AIDecision:
        decision = db.query(AIDecision).filter(AIDecision.id == decision_id).first()
        if not decision:
            raise ValueError(f"Decision {decision_id} not found")

        decision.status = "REJECTED"
        approval = db.query(Approval).filter(Approval.decision_id == decision_id).first()
        if approval:
            approval.status = "REJECTED"
            approval.comments = comments
            approval.approved_at = datetime.now(timezone.utc)

        db.commit()
        db.refresh(decision)
        return decision
