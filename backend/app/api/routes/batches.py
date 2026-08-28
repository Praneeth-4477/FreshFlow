from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.batch import FoodBatch
from app.models.location import Location
from app.models.product import Product
from app.services.shelf_life_service import ShelfLifeService

router = APIRouter()

@router.get("/batches/{id}")
def get_batch(id: str, db: Session = Depends(get_db)):
    batch = db.query(FoodBatch).filter(
        (FoodBatch.id == id) | (FoodBatch.batch_code.ilike(id))
    ).first()

    if not batch:
        raise HTTPException(status_code=404, detail=f"Batch {id} not found")

    prod = db.query(Product).filter(Product.id == batch.product_id).first()
    loc = db.query(Location).filter(Location.id == batch.location_id).first()

    daily_demand = 300.0 if loc and "Vellore" in loc.name else 150.0

    sl_metrics = ShelfLifeService.calculate_shelf_life_metrics(
        production_time=batch.production_time,
        expiry_time=batch.expiry_time,
        current_quantity=batch.quantity,
        daily_demand=daily_demand
    )

    return {
        "batchId": batch.batch_code,
        "sku": prod.name if prod else "Fresh Milk 1L",
        "category": prod.category if prod else "Dairy",
        "origin": batch.origin,
        "currentLocation": loc.name if loc else "Bangalore Distribution Center",
        "quantity": batch.quantity,
        "unit": prod.unit if prod else "units",
        "productionDate": batch.production_time.strftime("%Y-%m-%d %H:%M"),
        "expiryDate": batch.expiry_time.strftime("%Y-%m-%d %H:%M"),
        "remainingShelfLifeHours": sl_metrics["remaining_hours"],
        "currentValue": batch.quantity * (prod.base_price if prod else 60.0),
        "wastageProbability": sl_metrics["wastage_probability"],
        "demandVelocity": daily_demand,
        "recommendedDestination": "Vellore Store",
        "matchScore": 94,
        "temperatureHistory": [
            {"time": "00:00", "temp": 3.2},
            {"time": "04:00", "temp": 3.4},
            {"time": "08:00", "temp": 3.1},
            {"time": "12:00", "temp": 3.5}
        ]
    }
