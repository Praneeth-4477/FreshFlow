import json
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.batch import FoodBatch
from app.models.inventory import Inventory
from app.models.inventory_event import InventoryEvent
from app.models.location import Location
from app.models.product import Product
from app.services.risk_service import RiskService
from app.services.shelf_life_service import ShelfLifeService


class InventoryService:
    @staticmethod
    def get_inventory_items(
        db: Session,
        location_id: str | None = None,
        category: str | None = None,
        search: str | None = None
    ) -> list[dict]:
        query = db.query(FoodBatch, Product, Location).join(Product, FoodBatch.product_id == Product.id).join(Location, FoodBatch.location_id == Location.id)
        
        if location_id and location_id != "all":
            query = query.filter(FoodBatch.location_id == location_id)
        
        if category and category != "all":
            query = query.filter(Product.category.ilike(f"%{category}%"))
            
        batches = query.all()
        results = []

        for batch, product, location in batches:
            if search:
                q = search.lower()
                if not (q in product.sku.lower() or q in batch.batch_code.lower() or q in location.name.lower() or q in product.name.lower()):
                    continue

            # Daily demand
            daily_demand = 300.0 if location.city == "Vellore" else (150.0 if location.city == "Bangalore" else 200.0)
            
            # Shelf life metrics
            sl_metrics = ShelfLifeService.calculate_shelf_life_metrics(
                production_time=batch.production_time,
                expiry_time=batch.expiry_time,
                current_quantity=batch.quantity,
                daily_demand=daily_demand
            )

            days_of_supply = round(batch.quantity / daily_demand, 2) if daily_demand > 0 else 99.0
            stockout_risk = RiskService.calculate_stockout_risk(batch.quantity, daily_demand, days_of_supply)
            wastage_risk = sl_metrics["wastage_probability"]

            status = "HEALTHY"
            if stockout_risk > 80 or wastage_risk > 80:
                status = "CRITICAL"
            elif stockout_risk > 50 or wastage_risk > 50:
                status = "AT_RISK"
            elif stockout_risk > 25 or wastage_risk > 25:
                status = "WATCH"

            action = "HOLD"
            if location.city == "Vellore" and batch.quantity <= 100:
                action = "REDISTRIBUTE 600 UNITS FROM BANGALORE"
            elif location.city == "Bangalore" and batch.quantity >= 600:
                action = "REDISTRIBUTE 600 UNITS TO VELLORE"
            elif wastage_risk > 75:
                action = "APPLY 25% DYNAMIC DISCOUNT"

            results.append({
                "id": batch.id,
                "batchId": batch.batch_code,
                "sku": product.name,
                "category": product.category,
                "locationId": location.id,
                "locationName": location.name,
                "quantity": batch.quantity,
                "unit": product.unit,
                "unitCost": round(product.base_price * 0.75, 2),
                "unitPrice": product.base_price,
                "demandPerDay": daily_demand,
                "daysOfSupply": days_of_supply,
                "shelfLifeHours": sl_metrics["remaining_hours"],
                "expiryDate": batch.expiry_time.strftime("%Y-%m-%d %H:%M"),
                "productionDate": batch.production_time.strftime("%Y-%m-%d %H:%M"),
                "origin": batch.origin,
                "wastageRisk": wastage_risk,
                "stockoutRisk": stockout_risk,
                "status": status,
                "recommendedAction": action,
                "staleData": False
            })

        return results

    @staticmethod
    def record_inventory_event(
        db: Session,
        product_id: str,
        location_id: str,
        event_type: str,
        quantity_change: int,
        batch_id: str | None = None,
        reference_type: str | None = None,
        reference_id: str | None = None,
        reason: str | None = None,
        metadata: dict | None = None
    ) -> InventoryEvent:
        event = InventoryEvent(
            batch_id=batch_id,
            product_id=product_id,
            location_id=location_id,
            event_type=event_type,
            quantity_change=quantity_change,
            timestamp=datetime.now(timezone.utc),
            reference_type=reference_type,
            reference_id=reference_id,
            reason=reason,
            metadata_json=json.dumps(metadata) if metadata else None
        )
        db.add(event)

        # Update Inventory current state
        inv = db.query(Inventory).filter(Inventory.product_id == product_id, Inventory.location_id == location_id).first()
        if not inv:
            inv = Inventory(
                product_id=product_id,
                location_id=location_id,
                available_quantity=max(0, quantity_change),
                reserved_quantity=0,
                safety_stock=50
            )
            db.add(inv)
        else:
            inv.available_quantity = max(0, inv.available_quantity + quantity_change)
            inv.last_counted_at = datetime.now(timezone.utc)

        # Update FoodBatch quantity if batch specified
        if batch_id:
            batch = db.query(FoodBatch).filter(FoodBatch.id == batch_id).first()
            if batch:
                batch.quantity = max(0, batch.quantity + quantity_change)

        return event
