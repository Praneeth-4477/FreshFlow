
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.inventory_service import InventoryService

router = APIRouter()

@router.get("/inventory")
def get_inventory(
    location_id: str | None = None,
    category: str | None = None,
    search: str | None = None,
    db: Session = Depends(get_db)
):
    return InventoryService.get_inventory_items(db, location_id, category, search)

@router.get("/inventory/{id}")
def get_inventory_item(id: str, db: Session = Depends(get_db)):
    items = InventoryService.get_inventory_items(db)
    for i in items:
        if i["id"] == id or i["batchId"].lower() == id.lower():
            return i
    raise HTTPException(status_code=404, detail=f"Inventory item {id} not found")
