
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.shipment import Shipment
from app.services.logistics_service import LogisticsService

router = APIRouter()

@router.get("/logistics/routes")
def get_routes(db: Session = Depends(get_db)):
    return LogisticsService.get_routes(db)

@router.post("/logistics/routes/evaluate")
def evaluate_route(
    source: str,
    destination: str,
    shelf_life_hours: float,
    transport_hours: float | None = 6.5
):
    return LogisticsService.evaluate_route_feasibility(
        source_name=source,
        destination_name=destination,
        transport_hours=transport_hours,
        remaining_shelf_life_hours=shelf_life_hours
    )

@router.get("/logistics/shipments")
def get_shipments(db: Session = Depends(get_db)):
    shipments = db.query(Shipment).all()
    return [
        {
            "id": s.id,
            "shipmentCode": s.shipment_code,
            "sourceId": s.source_location_id,
            "destinationId": s.destination_location_id,
            "productId": s.product_id,
            "quantity": s.quantity,
            "status": s.status,
            "departureTime": s.departure_time.strftime("%Y-%m-%d %H:%M") if s.departure_time else None,
            "transportCost": s.transport_cost,
            "delayHours": s.delay_hours
        }
        for s in shipments
    ]
