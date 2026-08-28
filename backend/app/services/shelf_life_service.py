from datetime import datetime, timezone


class ShelfLifeService:
    @staticmethod
    def calculate_shelf_life_metrics(
        production_time: datetime,
        expiry_time: datetime,
        current_quantity: int,
        daily_demand: float
    ) -> dict:
        now = datetime.now(timezone.utc)
        
        # Ensure timezone awareness
        if production_time.tzinfo is None:
            production_time = production_time.replace(tzinfo=timezone.utc)
        if expiry_time.tzinfo is None:
            expiry_time = expiry_time.replace(tzinfo=timezone.utc)

        total_shelf_life_seconds = (expiry_time - production_time).total_seconds()
        remaining_seconds = max(0.0, (expiry_time - now).total_seconds())
        
        remaining_hours = round(remaining_seconds / 3600.0, 1)
        total_hours = max(1.0, total_shelf_life_seconds / 3600.0)
        remaining_percentage = round(min(100.0, (remaining_seconds / total_shelf_life_seconds) * 100.0), 1)

        days_remaining = remaining_hours / 24.0
        expected_consumption = min(float(current_quantity), round(daily_demand * days_remaining, 1))
        expected_excess = max(0.0, round(float(current_quantity) - expected_consumption, 1))
        expected_waste = int(expected_excess)

        expiry_risk = round(min(99.0, max(1.0, (1.0 - (remaining_hours / total_hours)) * 100.0)), 1)
        if expected_waste > 0 and current_quantity > 0:
            wastage_probability = round(min(99.0, (expected_waste / float(current_quantity)) * 100.0), 1)
        else:
            wastage_probability = round(max(2.0, expiry_risk * 0.3), 1)

        return {
            "total_hours": round(total_hours, 1),
            "remaining_hours": remaining_hours,
            "remaining_percentage": remaining_percentage,
            "expected_consumption": expected_consumption,
            "expected_excess": expected_excess,
            "expected_waste": expected_waste,
            "expiry_risk": expiry_risk,
            "wastage_probability": wastage_probability
        }
