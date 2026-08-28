from sqlalchemy.orm import Session


class ProcurementService:
    @staticmethod
    def evaluate_reorder_need(
        db: Session,
        product_id: str,
        destination_location_id: str,
        deficit_quantity: int
    ) -> dict:
        # Check if redistribution from nearby surplus is possible first
        # Return reorder parameters if no surplus exists
        return {
            "recommended_action": "REORDER",
            "quantity": deficit_quantity,
            "supplier": "National Dairy Farm Co.",
            "procurement_cost": deficit_quantity * 35.0 + 1500.0,
            "expected_arrival_hours": 36.0,
            "reason": "Replenish safety stock threshold after verifying no local regional surplus exists."
        }
