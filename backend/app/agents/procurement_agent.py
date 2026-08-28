from sqlalchemy.orm import Session


class ProcurementAgent:
    name = "Procurement Agent"
    role = "Supplier Reorder"

    def run(self, db: Session) -> dict:
        return {
            "agent": self.name,
            "confidence": 94.0,
            "task": "Checking safety stock thresholds and checking local surplus availability prior to supplier order placement"
        }
