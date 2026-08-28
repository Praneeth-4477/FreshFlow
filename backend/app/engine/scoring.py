class ActionScorer:
    # Configurable weights
    W_WASTE = 0.30
    W_STOCKOUT = 0.30
    W_COST = 0.15
    W_FEASIBILITY = 0.15
    W_CONFIDENCE = 0.10

    @classmethod
    def calculate_score(
        cls,
        waste_reduction_units: int,
        total_quantity: int,
        stockout_reduction_pct: float,
        cost_inr: float,
        transport_feasible: bool,
        confidence: float
    ) -> float:
        if not transport_feasible:
            return 0.0

        waste_score = (waste_reduction_units / max(1.0, float(total_quantity))) * 100.0 if total_quantity > 0 else 0.0
        waste_score = min(100.0, max(0.0, waste_score))

        stockout_score = min(100.0, max(0.0, stockout_reduction_pct))

        # Cost efficiency score
        cost_score = max(0.0, 100.0 - (cost_inr / 500.0))

        feasibility_score = 100.0 if transport_feasible else 0.0

        raw_score = (
            waste_score * cls.W_WASTE +
            stockout_score * cls.W_STOCKOUT +
            cost_score * cls.W_COST +
            feasibility_score * cls.W_FEASIBILITY +
            confidence * cls.W_CONFIDENCE
        )

        return round(min(99.0, max(1.0, raw_score)), 1)
