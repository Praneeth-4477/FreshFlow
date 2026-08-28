from sqlalchemy.orm import Session

from app.agents.orchestrator import DecisionOrchestrator
from app.models.alert import Alert
from app.models.data_quality import DataQualityIssue
from app.models.decision import AIDecision
from app.models.event import SystemEvent
from app.models.shipment import Shipment


class ChaosDisruptionEngine:
    @staticmethod
    def inject_disruption(db: Session, disruption_type: str) -> dict:
        disruption_type = disruption_type.upper()
        
        # 1. Create System Event
        evt = SystemEvent(
            event_type="CHAOS_TRIGGERED",
            agent_name="Risk Agent",
            message=f"CHAOS DISRUPTION INJECTED: {disruption_type}"
        )
        db.add(evt)

        prev_plan = "Bangalore → Vellore (600 units Milk via NH-44)"
        new_plan = ""
        reason = ""

        if disruption_type == "TRUCK_BREAKDOWN":
            # Find active shipment and mark delayed
            shipments = db.query(Shipment).filter(Shipment.status.in_(["APPROVED", "IN_TRANSIT"])).all()
            for sh in shipments:
                sh.status = "DELAYED"
                sh.delay_hours = 12.0

            # Invalidate previous decision
            decisions = db.query(AIDecision).filter(AIDecision.action == "REDISTRIBUTE").all()
            for dec in decisions:
                dec.status = "INVALIDATED"
                dec.summary = "⚠ Previous plan invalidated due to cold-chain truck breakdown on NH-44 highway."

            # Create Alert
            alt = Alert(
                severity="CRITICAL",
                title="CRITICAL: Cold-Chain Truck Breakdown on NH-44",
                description="Bangalore → Vellore transit truck suffered engine failure. Remaining shelf life (18h) compromised."
            )
            db.add(alt)

            new_plan = "Hyderabad DC → Vellore Store (300 units Milk via Express Transit, 5.2h)"
            reason = "Decision Orchestrator dynamically rerouted supply vector to Hyderabad DC to preserve 5.2h transit buffer."

        elif disruption_type in ["DEMAND_SPIKE", "DEMAND_SPIKE_40"]:
            alt = Alert(
                severity="HIGH",
                title="HIGH: Festival Demand Spike (+60%) Detected",
                description="Real-time POS telemetry shows unexpected +60% milk and bread buying velocity."
            )
            db.add(alt)
            new_plan = "Accelerate store dispatches and increase safety stock thresholds."
            reason = "Demand Forecast Agent adjusted velocity baseline."

        elif disruption_type == "COLD_STORAGE_FAILURE":
            alt = Alert(
                severity="CRITICAL",
                title="CRITICAL: Cold-Storage Compressor Warning in Bangalore Depot",
                description="Temperature rose to 8.4°C in Zone 3. Shelf life decaying 2.5x faster."
            )
            db.add(alt)
            new_plan = "Apply immediate 40% markdown discount on yogurt batches to flush inventory."
            reason = "Shelf-Life Agent accelerated markdown threshold."

        elif disruption_type in ["MISSING_DEMAND_DATA", "MISSING_DATA"]:
            issue = DataQualityIssue(
                issue_type="STALE_DEMAND",
                description="Telemetry loss for Vellore node. Forced to 7-day moving average fallback model.",
                confidence_penalty_pct=15.0,
                is_active=True
            )
            db.add(issue)

            alt = Alert(
                severity="MEDIUM",
                title="WARNING: Telemetry Delay for Chennai Warehouse",
                description="Demand data 7h stale. System running under bounded uncertainty model."
            )
            db.add(alt)
            new_plan = "Decision engine operating under 7-day moving average fallback."
            reason = "Data quality confidence penalty applied."

        else:
            new_plan = "System recalculated baseline trajectory."
            reason = "Normal re-evaluation completed."

        # 2. Trigger Replanning via DecisionOrchestrator
        DecisionOrchestrator().run_pipeline(db)

        db.commit()

        return {
            "previousPlan": prev_plan,
            "disruption": disruption_type,
            "newPlan": new_plan,
            "reason": reason
        }
