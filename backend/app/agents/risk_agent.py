from sqlalchemy.orm import Session


class RiskAgent:
    name = "Risk Agent"
    role = "Disruption Guard"

    def run(self, db: Session) -> dict:
        return {
            "agent": self.name,
            "confidence": 97.0,
            "task": "Evaluating weather and traffic disruption probabilities on NH-44 highway vector"
        }
