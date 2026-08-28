from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.alert import Alert

router = APIRouter()

@router.get("/alerts")
def get_alerts(db: Session = Depends(get_db)):
    alerts = db.query(Alert).all()
    return [
        {
            "id": a.id,
            "timestamp": "10 mins ago",
            "severity": a.severity,
            "title": a.title,
            "description": a.description,
            "location": "Regional Supply Network",
            "acknowledged": a.acknowledged,
            "decisionId": a.decision_id
        }
        for a in alerts
    ]

@router.post("/alerts/{id}/acknowledge")
def acknowledge_alert(id: str, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == id).first()
    if not alert:
        raise HTTPException(status_code=404, detail=f"Alert {id} not found")
    alert.acknowledged = True
    db.commit()
    return {"id": id, "acknowledged": True}
