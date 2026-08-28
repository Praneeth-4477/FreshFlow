class PricingService:
    @staticmethod
    def calculate_markdown(
        current_price: float,
        remaining_shelf_life_hours: float,
        inventory_units: int,
        demand_velocity: float,
        wastage_probability: float
    ) -> dict:
        if remaining_shelf_life_hours <= 12:
            markdown_pct = 40.0
        elif remaining_shelf_life_hours <= 18:
            markdown_pct = 25.0
        elif remaining_shelf_life_hours <= 36:
            markdown_pct = 15.0
        else:
            markdown_pct = 5.0

        recommended_price = round(current_price * (1.0 - markdown_pct / 100.0), 2)
        sell_through_pct = min(99.0, round(45.0 + markdown_pct * 1.8, 1))

        waste_without_discount = max(0, int(inventory_units * (wastage_probability / 100.0)))
        waste_with_discount = max(10, int(inventory_units * (1.0 - sell_through_pct / 100.0)))
        
        recovered_revenue = round((inventory_units - waste_with_discount) * recommended_price, 2)

        price_elasticity_data = [
            {"price": current_price, "sellThrough": 42, "revenue": round(inventory_units * 0.42 * current_price, 2)},
            {"price": round(current_price * 0.9, 2), "sellThrough": 65, "revenue": round(inventory_units * 0.65 * current_price * 0.9, 2)},
            {"price": recommended_price, "sellThrough": int(sell_through_pct), "revenue": recovered_revenue},
            {"price": round(current_price * 0.6, 2), "sellThrough": 98, "revenue": round(inventory_units * 0.98 * current_price * 0.6, 2)}
        ]

        return {
            "recommendedMarkdownPct": markdown_pct,
            "recommendedPrice": recommended_price,
            "expectedSellThroughPct": sell_through_pct,
            "expectedWasteWithoutDiscount": waste_without_discount,
            "expectedWasteWithDiscount": waste_with_discount,
            "expectedRevenueRecovered": recovered_revenue,
            "priceElasticityData": price_elasticity_data
        }
