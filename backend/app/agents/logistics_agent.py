from sqlalchemy.orm import Session

from app.services.logistics_service import LogisticsService


class LogisticsAgent:
    name = "Logistics Agent"
    role = "Route & Transport"

    def run(self, db: Session) -> dict:
        routes = LogisticsService.get_routes(db)
        viable = [r for r in routes if r["status"] == "VIABLE"]
        return {
            "agent": self.name,
            "total_routes_evaluated": len(routes),
            "viable_routes_count": len(viable),
            "confidence": 91.0,
            "task": "Evaluating regional routes for cold-chain transit time and vehicle capacity"
        }
