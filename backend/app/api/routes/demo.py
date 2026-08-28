from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.simulation.demo_scenario import DemoScenarioRunner

router = APIRouter()

@router.post("/demo/reset")
def reset_demo(db: Session = Depends(get_db)):
    return DemoScenarioRunner.reset_demo(db)

@router.post("/demo/start")
def start_demo(db: Session = Depends(get_db)):
    return DemoScenarioRunner.start_demo(db)

@router.post("/demo/step")
def step_demo(step: int = 1, db: Session = Depends(get_db)):
    return DemoScenarioRunner.step_demo(db, step)
