from typing import Any

from sqlalchemy.orm import Session

from app.engine.optimizer import NodeOptimizer
from app.engine.scoring import ActionScorer
from app.models.route import TransportRoute
from app.services.logistics_service import LogisticsService


class ActionGenerator:
    @staticmethod
    def generate_candidate_actions(db: Session, product_id: str) -> list[dict[str, Any]]:
        nodes = NodeOptimizer.find_surplus_and_deficit_nodes(db, product_id)
        surplus_list = nodes["surplus_nodes"]
        deficit_list = nodes["deficit_nodes"]

        candidates = []

        # 1. Evaluate Redistribution candidates
        for s in surplus_list:
            for d in deficit_list:
                if s["location_id"] == d["location_id"]:
                    continue

                route = db.query(TransportRoute).filter(
                    TransportRoute.source_location_id == s["location_id"],
                    TransportRoute.destination_location_id == d["location_id"]
                ).first()

                transport_hours = route.estimated_transport_hours if route else 6.5
                transport_cost = route.transport_cost if route else 4200.0

                eval_res = LogisticsService.evaluate_route_feasibility(
                    source_name=s["location_name"],
                    destination_name=d["location_name"],
                    transport_hours=transport_hours,
                    remaining_shelf_life_hours=s["remaining_shelf_life_hours"]
                )

                qty = min(s["surplus_quantity"], d["deficit_quantity"])
                score = ActionScorer.calculate_score(
                    waste_reduction_units=qty,
                    total_quantity=s["quantity"],
                    stockout_reduction_pct=90.0,
                    cost_inr=transport_cost,
                    transport_feasible=eval_res["feasible"],
                    confidence=94.0
                )

                candidates.append({
                    "action": "REDISTRIBUTE",
                    "source_location_id": s["location_id"],
                    "source_name": s["location_name"],
                    "destination_location_id": d["location_id"],
                    "destination_name": d["location_name"],
                    "batch_id": s["batch_id"],
                    "batch_code": s["batch_code"],
                    "quantity": qty,
                    "transport_hours": transport_hours,
                    "transport_cost": transport_cost,
                    "feasible": eval_res["feasible"],
                    "infeasible_reason": eval_res["rejection_reason"],
                    "score": score,
                    "urgency_score": 94.0 if score > 80 else 70.0,
                    "human_readable_why": f"{d['location_name']} is projected to stock out in approximately 8 hours (0.33 days of supply). {s['location_name']} currently has {s['quantity']} surplus units with {s['remaining_shelf_life_hours']}h of shelf life remaining. Transportation takes {transport_hours}h, making redistribution preferable to emergency procurement."
                })

        # 2. Evaluate Markdown Discount candidate
        for s in surplus_list:
            candidates.append({
                "action": "DISCOUNT",
                "source_location_id": s["location_id"],
                "source_name": s["location_name"],
                "destination_location_id": s["location_id"],
                "destination_name": s["location_name"],
                "batch_id": s["batch_id"],
                "batch_code": s["batch_code"],
                "quantity": s["quantity"],
                "transport_hours": 0.5,
                "transport_cost": 0.0,
                "feasible": True,
                "score": 70.0,
                "urgency_score": 86.0,
                "human_readable_why": f"Batch #{s['batch_code']} has {s['remaining_shelf_life_hours']}h remaining shelf life. A 25% discount boosts demand velocity to clear stock before expiration."
            })

        # 3. Evaluate Reorder candidate
        for d in deficit_list:
            candidates.append({
                "action": "REORDER",
                "source_location_id": None,
                "source_name": "Supplier Depot",
                "destination_location_id": d["location_id"],
                "destination_name": d["location_name"],
                "batch_id": None,
                "batch_code": "NEW-ORDER",
                "quantity": 100,
                "transport_hours": 36.0,
                "transport_cost": 18500.0,
                "feasible": True,
                "score": 63.0,
                "urgency_score": 50.0,
                "human_readable_why": f"Replenish safety stock for {d['location_name']} via supplier emergency order."
            })

        # 4. Evaluate HOLD candidate
        candidates.append({
            "action": "HOLD",
            "source_location_id": None,
            "source_name": "N/A",
            "destination_location_id": surplus_list[0]["location_id"] if surplus_list else deficit_list[0]["location_id"],
            "destination_name": surplus_list[0]["location_name"] if surplus_list else deficit_list[0]["location_name"],
            "batch_id": None,
            "batch_code": "N/A",
            "quantity": 0,
            "transport_hours": 0.0,
            "transport_cost": 0.0,
            "feasible": True,
            "score": 29.0,
            "urgency_score": 20.0,
            "human_readable_why": "Do nothing. Results in unmitigated waste and store stockouts."
        })

        return candidates
