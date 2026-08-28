from sqlalchemy.orm import Session

from app.services.pricing_service import PricingService


class PricingAgent:
    name = "Pricing Agent"
    role = "Dynamic Markdown"

    def run(self, db: Session) -> dict:
        pricing = PricingService.calculate_markdown(
            current_price=80.0,
            remaining_shelf_life_hours=14.0,
            inventory_units=650,
            demand_velocity=120.0,
            wastage_probability=86.0
        )
        return {
            "agent": self.name,
            "recommended_markdown_pct": pricing["recommendedMarkdownPct"],
            "expected_recovered_revenue": pricing["expectedRevenueRecovered"],
            "confidence": 89.0,
            "task": f"Calculating elasticity curves for yogurt batches (recommended markdown: -{pricing['recommendedMarkdownPct']}%)"
        }
