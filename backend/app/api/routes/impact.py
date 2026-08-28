from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.impact_service import ImpactService

router = APIRouter()

@router.get("/impact")
@router.get("/impact/history")
def get_impact(db: Session = Depends(get_db)):
    return ImpactService.get_impact_metrics(db)
