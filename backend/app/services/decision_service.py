from sqlalchemy.orm import Session

from app.models.batch import FoodBatch
from app.models.decision import AIDecision, AlternativeAction, DecisionFactor
from app.models.location import Location
from app.models.product import Product


class DecisionService:
    @staticmethod
    def get_decisions(
        db: Session,
        action: str | None = None,
        sort_by: str | None = "urgency"
    ) -> list[dict]:
        query = db.query(AIDecision)
        
        if action and action != "all":
            query = query.filter(AIDecision.action.ilike(f"%{action}%"))

        if sort_by == "urgency":
            query = query.order_by(AIDecision.urgency_score.desc())
        elif sort_by == "wastage":
            query = query.order_by(AIDecision.wastage_risk.desc())
        elif sort_by == "stockout":
            query = query.order_by(AIDecision.stockout_risk.desc())
        elif sort_by == "score":
            query = query.order_by(AIDecision.overall_score.desc())

        decisions = query.all()
        results = []

        for d in decisions:
            prod = db.query(Product).filter(Product.id == d.product_id).first()
            batch = db.query(FoodBatch).filter(FoodBatch.id == d.batch_id).first() if d.batch_id else None
            src = db.query(Location).filter(Location.id == d.source_location_id).first() if d.source_location_id else None
            dest = db.query(Location).filter(Location.id == d.destination_location_id).first()

            sku_name = prod.name if prod else "Fresh Milk 1L"
            batch_code = batch.batch_code if batch else "MILK-4821"
            src_name = src.name if src else "Bangalore Distribution Center"
            dest_name = dest.name if dest else "Vellore Store"

            # Fetch factors & alternatives
            factors = db.query(DecisionFactor).filter(DecisionFactor.decision_id == d.id).all()
            alternatives = db.query(AlternativeAction).filter(AlternativeAction.decision_id == d.id).all()

            results.append({
                "id": d.id,
                "timestamp": "12 seconds ago",
                "sku": sku_name,
                "batchId": batch_code,
                "sourceLocation": src_name,
                "destinationLocation": dest_name,
                "action": d.action,
                "quantity": d.quantity,
                "urgencyScore": d.urgency_score,
                "wastageRisk": d.wastage_risk,
                "stockoutRisk": d.stockout_risk,
                "confidence": d.confidence,
                "overallScore": d.overall_score,
                "reason": d.reason,
                "humanReadableWhy": d.summary,
                "factors": [{"name": f.factor_name, "score": f.score, "description": f.reason or ""} for f in factors],
                "alternatives": [
                    {
                        "id": a.option_key,
                        "action": a.action,
                        "title": a.title,
                        "expectedWaste": a.expected_waste,
                        "stockoutRisk": a.stockout_risk,
                        "costImpact": a.cost_impact,
                        "isAiSelected": a.is_ai_selected,
                        "reason": a.reason
                    }
                    for a in alternatives
                ],
                "requiresApproval": d.requires_approval,
                "approvalStatus": d.status,
                "transportConstraints": {
                    "route": f"{src_name} → {dest_name}",
                    "durationHours": 6.5,
                    "feasible": True
                },
                "staleDataIssue": d.stale_data_issue
            })

        return results

    @staticmethod
    def get_decision_by_id(db: Session, decision_id: str) -> dict | None:
        decisions = DecisionService.get_decisions(db)
        for d in decisions:
            if d["id"] == decision_id:
                return d
        return None
