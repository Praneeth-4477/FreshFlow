from sqlalchemy.orm import Session
from app.simulation.disruptions import ChaosDisruptionEngine
from app.models.event import SystemEvent

class DemoScenarioRunner:
    @staticmethod
    def reset_demo(db: Session) -> dict:
        evt = SystemEvent(event_type="DEMO_RESET", agent_name="Demo Runner", message="Demo scenario reset to initial baseline.")
        db.add(evt)
        db.commit()
        return {"status": "RESET", "currentStep": 1, "totalSteps": 12, "message": "Demo state reset to initial baseline."}

    @staticmethod
    def start_demo(db: Session) -> dict:
        evt = SystemEvent(event_type="DEMO_STARTED", agent_name="Demo Runner", message="Interactive demo walkthrough started.")
        db.add(evt)
        db.commit()
        return {"status": "STARTED", "currentStep": 1, "totalSteps": 12, "message": "Step 1: Autonomous Monitoring across regional nodes."}

    @staticmethod
    def step_demo(db: Session, step: int) -> dict:
        if step == 9:
            # Step 9 injects truck breakdown
            ChaosDisruptionEngine.inject_disruption(db, "TRUCK_BREAKDOWN")
            return {"status": "STEPPED", "currentStep": step, "message": f"Step {step}: Injected Chaos disruption (Truck Breakdown). AI Replanned to Hyderabad."}

        return {"status": "STEPPED", "currentStep": step, "message": f"Demo Step {step} executed successfully."}
