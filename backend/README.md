# FreshFlow AI - Backend & Dynamic Database

> *"Decide before food becomes waste."*

FreshFlow AI is an autonomous, multi-agent perishable food freshness & supply chain inventory optimization system built for hackathons and enterprise production.

---

## 🌟 Key Architecture & Features

1. **Autonomous 14-Step AI Decision Engine Pipeline**:
   - `OBSERVE` → `ANALYZE` → `PREDICT` → `GENERATE ACTIONS` → `SIMULATE` → `SELECT ACTION` → `REQUEST APPROVAL` → `EXECUTE` → `MONITOR` → `REPLAN`.
   - Generates score-optimized recommendations (`REDISTRIBUTE`, `PRIORITIZE_SHIPMENT`, `DISCOUNT`, `REORDER`, `HOLD`).
2. **Genuinely Dynamic Database**:
   - Built on **SQLAlchemy 2.0** + **PostgreSQL** (with zero-setup local SQLite `sqlite:///./freshflow.db` fallback).
   - State changes (receipt, sale, transfer out, transfer in, waste, expiry, reservation, discount, chaos disruption) write immutable records to the `inventory_events` transaction ledger table.
3. **8-Agent Multi-Agent Framework**:
   - `DemandAgent`, `InventoryAgent`, `ShelfLifeAgent`, `LogisticsAgent`, `PricingAgent`, `ProcurementAgent`, `RiskAgent`, and `DecisionOrchestrator`.
4. **Interactive Chaos Disruption Engine**:
   - Real-time injection of `TRUCK_BREAKDOWN`, `DEMAND_SPIKE`, `COLD_STORAGE_FAILURE`, `MISSING_DEMAND_DATA`, invalidating outdated plans and auto-triggering multi-agent replanning.
5. **Real-time Server-Sent Events (SSE)**:
   - Live stream endpoint at `GET /api/v1/events/stream`.
6. **Deterministic Test Suite & Hackathon Demo Scenario**:
   - Bangalore DC surplus (800 units Milk, 18h shelf life) vs Vellore Store deficit (100 units Milk, 300/day demand, 6.5h transport) -> Decision Engine evaluates route feasibility and selects `REDISTRIBUTE 600 units`.
   - Transport feasibility engine explicitly rejects routes if `transport_hours + buffer >= remaining_shelf_life_hours`.

---

## 🚀 Getting Started

### 1. Environment Setup
```bash
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
```

### 2. Environment Variables
Copy `.env.example` to `.env`:
```env
DATABASE_URL=sqlite:///./freshflow.db
FRONTEND_URL=http://localhost:3000
API_PREFIX=/api/v1
AUTO_EXEC_LIMIT_INR=25000.0
```

### 3. Run Migrations & Seed Database
```bash
python -m app.seed.seed_data
```

### 4. Start the FastAPI Server
```bash
uvicorn app.main:app --reload --port 8000
```
- Open Swagger API Documentation at: `http://localhost:8000/docs`
- Open ReDoc at: `http://localhost:8000/redoc`

---

## 🧪 Testing

Run full Pytest test suite:
```bash
python -m pytest tests/test_backend.py
```

Run Ruff Linter:
```bash
python -m ruff check .
```

---

## 🐳 Docker Deployment

```bash
docker-compose up --build
```
This starts PostgreSQL 15 and FastAPI on `http://localhost:8000`.
