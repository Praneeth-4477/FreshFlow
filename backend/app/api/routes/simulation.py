from fastapi import APIRouter

from app.schemas.domain_schemas import SimulationConfigSchema
from app.services.simulation_service import SimulationService

router = APIRouter()

@router.post("/simulation/run")
@router.post("/simulate")
def run_simulation(config: SimulationConfigSchema):
    return SimulationService.run_simulation(config)
