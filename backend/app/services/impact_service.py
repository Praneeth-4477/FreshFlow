from sqlalchemy.orm import Session

from app.models.approval import Approval
from app.models.impact import ImpactMetric


class ImpactService:
    @staticmethod
    def get_impact_metrics(db: Session) -> dict:
        impact = db.query(ImpactMetric).first()
        if not impact:
            impact = ImpactMetric(
                food_waste_prevented_kg=12480.0,
                cost_saved_inr=482000.0,
                stockouts_prevented=37,
                revenue_recovered_discounts_inr=184000.0,
                unnecessary_shipments_avoided=127,
                co2_emissions_avoided_kg=9200.0,
                ai_impact_score=94.0
            )
            db.add(impact)
            db.commit()

        # Count approved redistribution decisions dynamically
        approved_count = db.query(Approval).filter(Approval.status == "APPROVED").count()

        waste_prevented = impact.food_waste_prevented_kg + (approved_count * 600.0)
        cost_saved = impact.cost_saved_inr + (approved_count * 36000.0)
        stockouts_prevented = impact.stockouts_prevented + (approved_count * 1)

        return {
            "foodWastePreventedKg": waste_prevented,
            "costSavedINR": cost_saved,
            "stockoutsPrevented": stockouts_prevented,
            "revenueRecoveredDiscountsINR": impact.revenue_recovered_discounts_inr,
            "unnecessaryShipmentsAvoided": impact.unnecessary_shipments_avoided,
            "co2EmissionsAvoidedKg": impact.co2_emissions_avoided_kg,
            "aiImpactScore": impact.ai_impact_score,
            "historicalData": [
                {"month": "Mar", "wastePreventedKg": 2100, "costSavedINR": 85000, "stockoutsPrevented": 6},
                {"month": "Apr", "wastePreventedKg": 3400, "costSavedINR": 130000, "stockoutsPrevented": 9},
                {"month": "May", "wastePreventedKg": 4200, "costSavedINR": 165000, "stockoutsPrevented": 11},
                {"month": "Jun", "wastePreventedKg": 6800, "costSavedINR": 260000, "stockoutsPrevented": 18},
                {"month": "Jul", "wastePreventedKg": 9500, "costSavedINR": 370000, "stockoutsPrevented": 28},
                {"month": "Aug", "wastePreventedKg": int(waste_prevented), "costSavedINR": int(cost_saved), "stockoutsPrevented": stockouts_prevented}
            ],
            "scoreBreakdown": [
                {"category": "Waste Reduction", "score": 96},
                {"category": "Cost Optimization", "score": 92},
                {"category": "Service Level / Stockout Prevention", "score": 95},
                {"category": "Carbon & Transit Efficiency", "score": 91}
            ]
        }
