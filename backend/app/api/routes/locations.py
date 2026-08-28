from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.location import Location
from app.services.inventory_service import InventoryService

router = APIRouter()

@router.get("/locations")
def get_locations(db: Session = Depends(get_db)):
    locs = db.query(Location).all()
    items = InventoryService.get_inventory_items(db)
    
    results = []
    for l in locs:
        daily_demand = 300.0 if "Vellore" in l.name else 150.0
        loc_items = [i for i in items if i["locationId"] == l.id]
        total_units = sum(i["quantity"] for i in loc_items) or l.capacity // 2
        dos = round(total_units / daily_demand, 2) if daily_demand > 0 else 5.0

        results.append({
            "id": l.id,
            "name": l.name,
            "type": l.location_type,
            "city": l.city,
            "coordinates": {"lat": l.latitude, "lng": l.longitude},
            "totalInventoryUnits": total_units,
            "totalInventoryValue": total_units * 60.0,
            "dailyDemand": daily_demand,
            "daysOfSupply": dos,
            "highestRiskSku": "Fresh Milk 1L (#MILK-4821)",
            "expiryRisk": 42.0 if l.city == "Bangalore" else 15.0,
            "stockoutRisk": 94.0 if l.city == "Vellore" else 12.0,
            "status": l.status,
            "criticalAlert": "Imminent stockout in 8 hours for Fresh Milk 1L" if l.city == "Vellore" else None
        })
    return results

@router.get("/locations/{id}")
def get_location(id: str, db: Session = Depends(get_db)):
    locs = get_locations(db)
    for l in locs:
        if l["id"] == id:
            return l
    raise HTTPException(status_code=404, detail=f"Location {id} not found")
