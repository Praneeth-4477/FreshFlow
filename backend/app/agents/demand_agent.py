from sqlalchemy.orm import Session

from app.services.demand_service import DemandService


class DemandAgent:
    name = "Demand Forecast Agent"
    role = "Demand Prediction"

    def run(self, db: Session, product_id: str, location_id: str) -> dict:
        forecast = DemandService.get_forecast(db, product_id, location_id)
        is_uncertain = DemandService.is_data_uncertain(db, location_id)
        
        return {
            "agent": self.name,
            "forecast_daily_demand": forecast,
            "confidence": 74.0 if is_uncertain else 92.0,
            "stale_data": is_uncertain,
            "task": f"Evaluating demand velocity ({forecast}/day) for location {location_id}"
        }
