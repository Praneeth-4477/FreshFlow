from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.agent import AgentState
from app.models.event import SystemEvent
from app.models.location import Location
from app.services.decision_service import DecisionService
from app.services.impact_service import ImpactService
from app.services.inventory_service import InventoryService

router = APIRouter()

@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    locs = db.query(Location).all()
    impact = ImpactService.get_impact_metrics(db)
    decisions = DecisionService.get_decisions(db)
    items = InventoryService.get_inventory_items(db)
    
    agents = db.query(AgentState).all()
    events = db.query(SystemEvent).order_by(SystemEvent.timestamp.desc()).limit(10).all()

    locations_summary = []
    for l in locs:
        daily_demand = 300.0 if "Vellore" in l.name else 150.0
        loc_items = [i for i in items if i["locationId"] == l.id]
        total_units = sum(i["quantity"] for i in loc_items) or l.capacity // 2
        dos = round(total_units / daily_demand, 2) if daily_demand > 0 else 5.0
        
        locations_summary.append({
            "id": l.id,
            "name": l.name,
            "type": l.location_type,
            "city": l.city,
            "coordinates": {"lat": l.latitude, "lng": l.longitude},
            "totalInventoryUnits": total_units,
            "totalInventoryValue": total_units * 60.0,
            "dailyDemand": daily_demand,
            "daysOfSupply": dos,
            "highestRiskSku": "Fresh Milk 1L (#MILK-4821)",
            "expiryRisk": 42.0 if l.city == "Bangalore" else 15.0,
            "stockoutRisk": 94.0 if l.city == "Vellore" else 12.0,
            "status": l.status,
            "criticalAlert": "Imminent stockout in 8 hours for Fresh Milk 1L" if l.city == "Vellore" else None
        })

    return {
        "systemStatus": "● AI Agent Active - Continuously monitoring",
        "foodAtRiskUnits": 1240,
        "wastagePreventedUnits": int(impact["foodWastePreventedKg"]),
        "costSavedINR": impact["costSavedINR"],
        "stockoutsPrevented": impact["stockoutsPrevented"],
        "averageWasteRisk": 18.4,
        "activeDecisionsCount": len(decisions),
        "locations": locations_summary,
        "topDecisions": decisions,
        "agentActivities": [
            {
                "id": e.id,
                "timestamp": e.timestamp.strftime("%H:%M:%S"),
                "agentId": "agent-master",
                "agentName": e.agent_name,
                "message": e.message,
                "type": "action"
            }
            for e in events
        ]
    }
