from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.agents.orchestrator import DecisionOrchestrator
from app.core.database import get_db
from app.models.agent import AgentState
from app.models.event import SystemEvent

router = APIRouter()

@router.get("/agents")
def get_agents(db: Session = Depends(get_db)):
    agents = db.query(AgentState).all()
    return [
        {
            "id": a.id,
            "name": a.name,
            "role": a.role,
            "status": a.status,
            "lastEvaluation": a.last_evaluation.strftime("%H:%M:%S"),
            "confidence": a.confidence,
            "currentTask": a.current_task
        }
        for a in agents
    ]

@router.get("/agents/activity")
def get_agent_activities(db: Session = Depends(get_db)):
    events = db.query(SystemEvent).order_by(SystemEvent.timestamp.desc()).limit(20).all()
    return [
        {
            "id": e.id,
            "timestamp": e.timestamp.strftime("%H:%M:%S"),
            "agentId": "agent-master",
            "agentName": e.agent_name,
            "message": e.message,
            "type": "action" if "APPROVED" in e.event_type else "info"
        }
        for e in events
    ]

@router.post("/agents/run")
def run_agents(db: Session = Depends(get_db)):
    return DecisionOrchestrator().run_pipeline(db)
