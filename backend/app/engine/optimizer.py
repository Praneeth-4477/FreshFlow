from typing import Any

from sqlalchemy.orm import Session

from app.models.batch import FoodBatch
from app.models.location import Location
from app.services.demand_service import DemandService
from app.services.shelf_life_service import ShelfLifeService


class NodeOptimizer:
    @staticmethod
    def find_surplus_and_deficit_nodes(db: Session, product_id: str) -> dict[str, list[dict[str, Any]]]:
        surplus_nodes = []
        deficit_nodes = []

        batches = db.query(FoodBatch).filter(
            FoodBatch.product_id == product_id,
            FoodBatch.quantity > 0,
            FoodBatch.status == "AVAILABLE"
        ).all()

        for batch in batches:
            location = db.query(Location).filter(Location.id == batch.location_id).first()
            if not location:
                continue

            demand_per_day = DemandService.get_forecast(db, product_id, location.id)
            safety_horizon_days = 3.0
            required_safety_stock = demand_per_day * safety_horizon_days + 50.0

            sl_metrics = ShelfLifeService.calculate_shelf_life_metrics(
                production_time=batch.production_time,
                expiry_time=batch.expiry_time,
                current_quantity=batch.quantity,
                daily_demand=demand_per_day
            )

            remaining_hours = sl_metrics["remaining_hours"]

            # Surplus condition: inventory > required_safety_stock OR high expiry risk
            if batch.quantity > required_safety_stock or remaining_hours <= 24:
                surplus_qty = int(max(100, batch.quantity - (demand_per_day * 1.5)))
                surplus_nodes.append({
                    "batch_id": batch.id,
                    "batch_code": batch.batch_code,
                    "location_id": location.id,
                    "location_name": location.name,
                    "quantity": batch.quantity,
                    "surplus_quantity": surplus_qty,
                    "remaining_shelf_life_hours": remaining_hours,
                    "daily_demand": demand_per_day
                })

            # Deficit condition: inventory < required_safety_stock
            if batch.quantity < required_safety_stock:
                deficit_qty = int(max(100, (demand_per_day * 2.5) - batch.quantity))
                deficit_nodes.append({
                    "batch_id": batch.id,
                    "location_id": location.id,
                    "location_name": location.name,
                    "quantity": batch.quantity,
                    "deficit_quantity": deficit_qty,
                    "daily_demand": demand_per_day,
                    "days_of_supply": round(batch.quantity / max(1.0, demand_per_day), 2)
                })

        return {
            "surplus_nodes": surplus_nodes,
            "deficit_nodes": deficit_nodes
        }
