class RiskService:
    @staticmethod
    def calculate_stockout_risk(available_quantity: int, daily_demand: float, days_of_supply: float) -> float:
        if daily_demand <= 0:
            return 0.0
        if available_quantity <= 0:
            return 99.0
        
        # Exponential curve based on days of supply
        if days_of_supply <= 0.5:
            return 94.0
        elif days_of_supply <= 1.0:
            return 82.0
        elif days_of_supply <= 2.0:
            return 55.0
        elif days_of_supply <= 3.0:
            return 30.0
        elif days_of_supply <= 5.0:
            return 12.0
        else:
            return 4.0

    @staticmethod
    def calculate_wastage_risk(remaining_hours: float, current_quantity: int, daily_demand: float) -> float:
        if remaining_hours <= 0:
            return 100.0
        if current_quantity <= 0:
            return 0.0
        
        days_remaining = remaining_hours / 24.0
        expected_demand_during_shelf_life = daily_demand * days_remaining
        
        if expected_demand_during_shelf_life <= 0:
            return 95.0
        
        ratio = current_quantity / expected_demand_during_shelf_life
        if ratio >= 2.0:
            return 92.0
        elif ratio >= 1.5:
            return 87.0
        elif ratio >= 1.1:
            return 74.0
        elif ratio >= 0.9:
            return 42.0
        else:
            return 10.0

    @staticmethod
    def calculate_overall_risk(stockout_risk: float, wastage_risk: float, expiry_risk: float) -> float:
        score = max(stockout_risk, wastage_risk) * 0.7 + expiry_risk * 0.3
        return round(min(99.0, max(1.0, score)), 1)
