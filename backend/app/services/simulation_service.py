from app.schemas.domain_schemas import SimulationConfigSchema


class SimulationService:
    @staticmethod
    def run_simulation(config: SimulationConfigSchema) -> dict:
        demand_mult = config.current_demand / 300.0
        transport_time = config.transport_time_hours

        baseline_waste = max(0, int(500 * demand_mult))
        
        if transport_time >= config.shelf_life_hours:
            ai_waste = max(0, int(450 * demand_mult))
            ai_stockout_prob = 88.0
        else:
            ai_waste = max(0, int(40 * demand_mult))
            ai_stockout_prob = max(2.0, round(4.0 * demand_mult, 1))

        return {
            "scenarioName": f"{config.sku} ({config.source_location} → {config.destination_location})",
            "baseline": {
                "expectedWaste": baseline_waste,
                "stockoutProb": min(99.0, round(92.0 * demand_mult, 1)),
                "totalCost": baseline_waste * 50.0,
                "serviceLevel": max(20.0, round(45.0 / demand_mult, 1)),
                "carbonImpactKg": 180.0
            },
            "aiPlan": {
                "expectedWaste": ai_waste,
                "stockoutProb": ai_stockout_prob,
                "totalCost": ai_waste * 50.0 + 4200.0,
                "serviceLevel": 98.0 if ai_stockout_prob < 20 else 55.0,
                "carbonImpactKg": 65.0
            },
            "alternative": {
                "expectedWaste": int(baseline_waste * 0.6),
                "stockoutProb": 15.0,
                "totalCost": round(baseline_waste * 30.0 + 12000.0, 2),
                "serviceLevel": 88.0,
                "carbonImpactKg": 210.0
            },
            "trajectory72h": [
                {"hour": "NOW", "current": config.quantity, "noAction": config.quantity, "aiIntervention": config.quantity},
                {"hour": "+6h", "current": max(0, int(config.quantity - config.current_demand * 0.25)), "noAction": max(0, int(config.quantity - config.current_demand * 0.25)), "aiIntervention": max(0, int(config.quantity - config.current_demand * 0.25))},
                {"hour": "+12h", "current": 0, "noAction": 0, "aiIntervention": int(config.quantity * 0.8)},
                {"hour": "+24h", "current": 0, "noAction": 0, "aiIntervention": int(config.quantity * 0.6)},
                {"hour": "+36h", "current": 0, "noAction": 0, "aiIntervention": int(config.quantity * 0.45)},
                {"hour": "+48h", "current": 0, "noAction": 0, "aiIntervention": int(config.quantity * 0.25)},
                {"hour": "+72h", "current": 0, "noAction": 0, "aiIntervention": int(config.quantity * 0.1)}
            ]
        }
