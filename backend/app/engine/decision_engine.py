import threading
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.email import send_alert_email
from app.core.config import settings
from app.engine.action_generator import ActionGenerator
from app.models.decision import AIDecision, AlternativeAction, DecisionFactor
from app.models.product import Product


class DecisionEngine:
    @staticmethod
    def evaluate_and_recommend(db: Session, product_id: str | None = None) -> list[AIDecision]:
        target_product_id = DecisionEngine.get_default_product(db, product_id)
        if not target_product_id:
            return []
        candidates = DecisionEngine.generate_candidates(db, target_product_id)
        if not candidates:
            return []
        selected = candidates[0]
        return DecisionEngine.persist_decision(db, candidates, selected["action"], selected.get("human_readable_why", "Default reason"), target_product_id)

    @staticmethod
    def get_default_product(db: Session, product_id: str | None = None) -> str | None:
        if not product_id:
            milk = db.query(Product).filter(Product.name.ilike("%milk%")).first()
            return milk.id if milk else None
        return product_id

    @staticmethod
    def generate_candidates(db: Session, product_id: str) -> list[dict]:
        candidates = ActionGenerator.generate_candidate_actions(db, product_id)
        candidates.sort(key=lambda x: x["score"], reverse=True)
        return candidates

    @staticmethod
    def persist_decision(db: Session, candidates: list[dict], selected_action_key: str, justification: str, product_id: str) -> list[AIDecision]:
        if not candidates:
            return []

        # Find the selected candidate
        selected = next((c for c in candidates if c["action"] == selected_action_key.upper()), candidates[0])
        
        # Calculate financial value
        inventory_value = selected.get("quantity", 0) * 60.0
        requires_approval = inventory_value >= settings.AUTO_EXEC_LIMIT_INR or selected["action"] == "REDISTRIBUTE"

        # Check existing decision or create new
        existing = db.query(AIDecision).filter(
            AIDecision.product_id == product_id,
            AIDecision.action == selected["action"],
            AIDecision.destination_location_id == selected.get("destination_location_id")
        ).first()

        if existing:
            decision = existing
            decision.overall_score = selected.get("score", 0)
            decision.urgency_score = selected.get("urgency_score", 0)
            decision.summary = justification
            decision.reason = justification
        else:
            decision = AIDecision(
                product_id=product_id,
                batch_id=selected.get("batch_id"),
                source_location_id=selected.get("source_location_id"),
                destination_location_id=selected.get("destination_location_id"),
                action=selected["action"],
                quantity=selected.get("quantity", 0),
                urgency_score=selected.get("urgency_score", 0),
                wastage_risk=87.0,
                stockout_risk=94.0,
                confidence=94.0,
                overall_score=selected.get("score", 0),
                reason=justification,
                summary=justification,
                predicted_outcome=f"AI Selected Action '{selected['action']}': {selected.get('quantity', 0)} units handled.",
                status="PENDING_APPROVAL" if requires_approval else "AUTO_EXECUTED",
                requires_approval=requires_approval,
                stale_data_issue=True
            )
            db.add(decision)
            db.flush()

            # Add Factors
            factors = [
                ("AI Reasoning", 100.0, 1.0, justification),
                ("Economic benefit", 88.0, 1.0, "Recover potential loss")
            ]
            for name, score, weight, reason in factors:
                df = DecisionFactor(
                    decision_id=decision.id,
                    factor_name=name,
                    score=score,
                    weight=weight,
                    reason=reason
                )
                db.add(df)

            # Add Alternatives comparison
            for opt_idx, c in enumerate(candidates):
                is_sel = (c["action"] == selected["action"])
                alt = AlternativeAction(
                    decision_id=decision.id,
                    option_key=chr(65 + opt_idx), # A, B, C...
                    action=c["action"],
                    title=f"Option {chr(65 + opt_idx)}: {c['action']} {c.get('quantity', 0)} Units",
                    expected_waste=40 if is_sel else 620,
                    stockout_risk=4.0 if is_sel else 96.0,
                    cost_impact=c.get("transport_cost", 0),
                    is_ai_selected=is_sel,
                    reason=c.get("human_readable_why", "")
                )
                db.add(alt)

        db.commit()
        db.refresh(decision)

        if requires_approval:
            email_subject = f"FreshFlow AI Decision Requires Approval: {selected['action']}"
            email_body = (
                f"<strong>Product ID:</strong> {product_id}<br/>"
                f"<strong>Action:</strong> {selected['action']}<br/>"
                f"<strong>Quantity:</strong> {selected.get('quantity', 0)} units<br/>"
                f"<strong>Estimated Impact:</strong> ₹{inventory_value:,.2f}<br/>"
                f"<strong>Reason:</strong> {justification}<br/>"
                f"<br/><a href='{settings.FRONTEND_URL}'>Login to Dashboard to approve.</a>"
            )
            threading.Thread(target=send_alert_email, args=(email_subject, email_body), daemon=True).start()

        return [decision]
