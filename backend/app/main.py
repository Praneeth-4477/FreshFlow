from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import (
    agents,
    alerts,
    approvals,
    batches,
    chaos,
    dashboard,
    decisions,
    demo,
    events,
    impact,
    inventory,
    locations,
    logistics,
    pricing,
    simulation,
)
from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.seed.seed_data import seed_database

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Autonomous Food Supply Chain Decision System API"
)

# CORS Configuration
origins = [
    settings.FRONTEND_URL,
    "http://localhost:3000",
    "http://127.0.0.1:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Standardized Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": str(exc),
                "details": {}
            }
        }
    )

# Startup DB init & seed
# Startup Event
@app.on_event("startup")
def on_startup():
    # Database is now enterprise-managed via Alembic migrations.
    # Run `alembic upgrade head` to ensure schema is ready.
    pass

# Health endpoints
@app.get("/health")
@app.get(f"{settings.API_PREFIX}/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected",
        "version": settings.VERSION
    }

# Include API Routers
api_prefix = settings.API_PREFIX
app.include_router(dashboard.router, prefix=api_prefix, tags=["Dashboard"])
app.include_router(inventory.router, prefix=api_prefix, tags=["Inventory"])
app.include_router(locations.router, prefix=api_prefix, tags=["Locations"])
app.include_router(batches.router, prefix=api_prefix, tags=["Batches"])
app.include_router(decisions.router, prefix=api_prefix, tags=["Decisions"])
app.include_router(simulation.router, prefix=api_prefix, tags=["Simulation"])
app.include_router(logistics.router, prefix=api_prefix, tags=["Logistics"])
app.include_router(pricing.router, prefix=api_prefix, tags=["Pricing"])
app.include_router(agents.router, prefix=api_prefix, tags=["Agents"])
app.include_router(alerts.router, prefix=api_prefix, tags=["Alerts"])
app.include_router(impact.router, prefix=api_prefix, tags=["Impact"])
app.include_router(approvals.router, prefix=api_prefix, tags=["Approvals"])
app.include_router(demo.router, prefix=api_prefix, tags=["Demo"])
app.include_router(chaos.router, prefix=api_prefix, tags=["Chaos"])
app.include_router(events.router, prefix=api_prefix, tags=["Events"])
