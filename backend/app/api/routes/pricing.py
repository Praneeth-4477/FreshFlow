from fastapi import APIRouter

from app.services.pricing_service import PricingService

router = APIRouter()

@router.get("/pricing/recommendations")
def get_pricing_recommendations():
    p1 = PricingService.calculate_markdown(
        current_price=80.0,
        remaining_shelf_life_hours=14.0,
        inventory_units=650,
        demand_velocity=120.0,
        wastage_probability=86.0
    )
    p2 = PricingService.calculate_markdown(
        current_price=95.0,
        remaining_shelf_life_hours=36.0,
        inventory_units=140,
        demand_velocity=45.0,
        wastage_probability=68.0
    )

    return [
        {
            "id": "pr-1",
            "sku": "Greek Yogurt 400g",
            "batchId": "YOG-9921",
            "location": "Bangalore Distribution Center",
            "currentPrice": 80.0,
            "remainingShelfLifeHours": 14.0,
            "inventoryUnits": 650,
            "demandVelocity": 120.0,
            "wastageProbability": 86.0,
            **p1
        },
        {
            "id": "pr-2",
            "sku": "Cottage Cheese 200g",
            "batchId": "CHE-1190",
            "location": "Pondicherry Store",
            "currentPrice": 95.0,
            "remainingShelfLifeHours": 36.0,
            "inventoryUnits": 140,
            "demandVelocity": 45.0,
            "wastageProbability": 68.0,
            **p2
        }
    ]

@router.post("/pricing/simulate")
def simulate_pricing(batch_id: str, markdown_pct: float):
    return PricingService.calculate_markdown(
        current_price=80.0,
        remaining_shelf_life_hours=14.0,
        inventory_units=650,
        demand_velocity=120.0,
        wastage_probability=86.0
    )
