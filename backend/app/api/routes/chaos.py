from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.simulation.disruptions import ChaosDisruptionEngine

router = APIRouter()

@router.post("/chaos/inject")
def inject_chaos(type: str = "TRUCK_BREAKDOWN", db: Session = Depends(get_db)):
    return ChaosDisruptionEngine.inject_disruption(db, type)
