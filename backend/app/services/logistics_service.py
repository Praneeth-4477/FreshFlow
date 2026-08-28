from datetime import datetime, timezone, timedelta
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.route import TransportRoute
from app.models.shipment import Shipment
from app.models.location import Location
from app.services.inventory_service import InventoryService

class LogisticsService:
    @staticmethod
    def evaluate_route_feasibility(
        source_name: str,
        destination_name: str,
        transport_hours: float,
        remaining_shelf_life_hours: float
    ) -> dict:
        loading_unloading_buffer_hours = 1.0
        total_required_hours = transport_hours + loading_unloading_buffer_hours

        is_feasible = remaining_shelf_life_hours > total_required_hours

        if not is_feasible:
            return {
                "status": "INFEASIBLE",
                "feasible": False,
                "rejection_reason": f"ROUTE REJECTED: Transport duration ({transport_hours}h + {loading_unloading_buffer_hours}h buffer) >= remaining shelf life ({remaining_shelf_life_hours}h). Food is expected to expire before reaching destination."
            }
        elif remaining_shelf_life_hours - total_required_hours < 6.0:
            return {
                "status": "RISKY",
                "feasible": True,
                "rejection_reason": f"NARROW MARGIN: Transit time leaves only {(remaining_shelf_life_hours - total_required_hours):.1f}h store shelf buffer upon arrival."
            }
        else:
            return {
                "status": "VIABLE",
                "feasible": True,
                "rejection_reason": None
            }

    @staticmethod
    def get_routes(db: Session) -> List[dict]:
        results = []

        for rt in db.query(TransportRoute).all():
            src = db.query(Location).filter(Location.id == rt.source_location_id).first()
            dest = db.query(Location).filter(Location.id == rt.destination_location_id).first()

            src_name = src.name if src else "Unknown Source"
            dest_name = dest.name if dest else "Unknown Destination"

            remaining_hours = 18.0 if "Bangalore" in src_name and "Vellore" in dest_name else (8.0 if "Hyderabad" in src_name and "Vellore" in dest_name else 24.0)

            eval_res = LogisticsService.evaluate_route_feasibility(
                source_name=src_name,
                destination_name=dest_name,
                transport_hours=rt.estimated_transport_hours,
                remaining_shelf_life_hours=remaining_hours
            )

            results.append({
                "id": rt.id,
                "source": src_name,
                "destination": dest_name,
                "distanceKm": rt.distance_km,
                "transportHours": rt.estimated_transport_hours,
                "quantity": 600,
                "estimatedCost": rt.transport_cost,
                "remainingShelfLifeHours": remaining_hours,
                "status": eval_res["status"],
                "rejectionReason": eval_res["rejection_reason"]
            })

        return results

    @staticmethod
    def create_shipment(
        db: Session,
        source_id: str,
        destination_id: str,
        product_id: str,
        quantity: int,
        batch_id: Optional[str] = None
    ) -> Shipment:
        code = f"SH-{int(datetime.now(timezone.utc).timestamp())}"
        
        # Calculate departure & arrival
        now = datetime.now(timezone.utc)
        eta = now + timedelta(hours=6.5)

        shipment = Shipment(
            shipment_code=code,
            source_location_id=source_id,
            destination_location_id=destination_id,
            product_id=product_id,
            batch_id=batch_id,
            quantity=quantity,
            status="APPROVED",
            departure_time=now,
            estimated_arrival_time=eta,
            transport_cost=4200.0
        )
        db.add(shipment)
        
        # Reserve inventory at source
        InventoryService.record_inventory_event(
            db=db,
            product_id=product_id,
            location_id=source_id,
            event_type="RESERVATION",
            quantity_change=-quantity,
            batch_id=batch_id,
            reference_type="SHIPMENT",
            reference_id=shipment.id,
            reason=f"Shipment {code} dispatch reservation"
        )
        
        db.commit()
        db.refresh(shipment)
        return shipment
