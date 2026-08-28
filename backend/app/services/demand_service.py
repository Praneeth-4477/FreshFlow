from sqlalchemy.orm import Session
from app.models.demand import DemandHistory
from app.models.data_quality import DataQualityIssue

class DemandService:
    @staticmethod
    def get_forecast(db: Session, product_id: str, location_id: str) -> float:
        history_records = db.query(DemandHistory).filter(
            DemandHistory.product_id == product_id,
            DemandHistory.location_id == location_id
        ).order_by(DemandHistory.date.desc()).limit(7).all()

        if history_records:
            total_sold = sum(r.quantity_sold for r in history_records)
            avg = total_sold / float(len(history_records))
            return round(avg, 1)

        # Fallback default values
        return 300.0 if "vel" in location_id or "Vellore" in location_id else 150.0

    @staticmethod
    def is_data_uncertain(db: Session, location_id: str) -> bool:
        issue = db.query(DataQualityIssue).filter(
            DataQualityIssue.location_id == location_id,
            DataQualityIssue.is_active == True
        ).first()
        return issue is not None
