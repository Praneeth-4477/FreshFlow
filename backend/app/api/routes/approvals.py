from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.approval_service import ApprovalService

router = APIRouter()

@router.post("/approvals/{decision_id}/approve")
def approve_decision(decision_id: str, db: Session = Depends(get_db)):
    try:
        dec = ApprovalService.approve_decision(db, decision_id)
        return {"status": "APPROVED", "decisionId": decision_id, "action": dec.action}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/approvals/{decision_id}/reject")
def reject_decision(decision_id: str, db: Session = Depends(get_db)):
    try:
        dec = ApprovalService.reject_decision(db, decision_id)
        return {"status": "REJECTED", "decisionId": decision_id}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
