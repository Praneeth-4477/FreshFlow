from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.decision_service import DecisionService
from app.engine.decision_engine import DecisionEngine

router = APIRouter()

@router.get("/decisions")
def get_decisions(
    action: Optional[str] = None,
    sort_by: Optional[str] = "urgency",
    db: Session = Depends(get_db)
):
    return DecisionService.get_decisions(db, action=action, sort_by=sort_by)

@router.get("/decisions/{id}")
def get_decision(id: str, db: Session = Depends(get_db)):
    decision = DecisionService.get_decision_by_id(db, id)
    if not decision:
        raise HTTPException(status_code=404, detail=f"Decision {id} not found")
    return decision

@router.post("/decisions/evaluate")
@router.post("/decisions/recalculate")
def evaluate_decisions(db: Session = Depends(get_db)):
    DecisionEngine.evaluate_and_recommend(db)
    return DecisionService.get_decisions(db)
