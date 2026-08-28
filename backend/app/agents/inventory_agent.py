from sqlalchemy.orm import Session

from app.services.inventory_service import InventoryService


class InventoryAgent:
    name = "Inventory Analysis Agent"
    role = "Stock Monitoring"

    def run(self, db: Session) -> dict:
        items = InventoryService.get_inventory_items(db)
        surplus_count = sum(1 for i in items if i["quantity"] >= 600)
        
        return {
            "agent": self.name,
            "total_items_tracked": len(items),
            "surplus_nodes_count": surplus_count,
            "confidence": 95.0,
            "task": "Tracking surplus and deficit inventory nodes across regional supply chain"
        }
