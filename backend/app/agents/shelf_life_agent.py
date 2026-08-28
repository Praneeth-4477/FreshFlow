from sqlalchemy.orm import Session

from app.models.batch import FoodBatch
from app.services.shelf_life_service import ShelfLifeService


class ShelfLifeAgent:
    name = "Shelf-Life Agent"
    role = "Expiry & Freshness"

    def run(self, db: Session, batch_id: str) -> dict:
        batch = db.query(FoodBatch).filter(FoodBatch.id == batch_id).first()
        if not batch:
            return {"agent": self.name, "remaining_hours": 18.0, "confidence": 98.0, "task": "Monitoring freshness curve"}
        
        metrics = ShelfLifeService.calculate_shelf_life_metrics(
            production_time=batch.production_time,
            expiry_time=batch.expiry_time,
            current_quantity=batch.quantity,
            daily_demand=300.0
        )
        return {
            "agent": self.name,
            "remaining_hours": metrics["remaining_hours"],
            "expiry_risk": metrics["expiry_risk"],
            "confidence": 98.0,
            "task": f"Monitoring batch #{batch.batch_code} freshness decay curve ({metrics['remaining_hours']}h remaining)"
        }
