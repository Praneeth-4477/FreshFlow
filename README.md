<div align="center">
  <img src="public/globe.svg" alt="FreshFlow Logo" width="100"/>
  <h1>FreshFlow AI</h1>
  <p><strong>The Autonomous Cold-Chain Command Center</strong></p>
</div>

<br/>

## 🧊 About the Project

**FreshFlow AI** is an enterprise-grade logistics and inventory orchestration platform engineered specifically for the highly volatile perishable food industry (e.g. Dairy, Produce, Pharmaceuticals). 

Every year, millions of tons of perishables spoil in transit or rot in cold-storage warehouses due to unpredictable demand and reactive logistics routing. **FreshFlow AI flips supply chain management from reactive to predictive.** By leveraging continuous telemetry feeds, machine learning, and dynamic scenario modeling, the system identifies shelf-life decay risks and executes precision redistribution.

### 🌟 Key Features
- **Dynamic Risk Evaluation Matrix:** Aggregates location stock limits, demand variance, and shelf-life buffers to immediately classify vector feasibility (`VIABLE`, `RISKY`, `INFEASIBLE`). 
- **Strategic Scenario Simulator:** Live visual plotting of 72-hour trajectories. Lets supply chain managers simulate supply interventions and weather interruptions (e.g. *Cold-storage failure*, *Demand Spikes*).
- **Intelligent Markdown Engine:** Automatically configures micro-discount vectors to encourage local inventory liquidation, recovering capital before absolute spoilage.
- **Agentic Multi-Node Re-Routing:** Evaluates interconnected network nodes to seamlessly distribute excess surplus to highly deficient retail centers.

---

## 🏗 System Architecture

The FreshFlow architecture relies on a highly decoupled Full-Stack setup optimized for concurrency. 

### 1. Frontend (`/`) 
- **Framework:** Next.js 14, React, Tailwind CSS 
- **Visualizations:** Custom topology renders via `react-simple-maps`, financial graphing via `recharts`.
- **State:** Decoupled `Context API` caching synchronized via resilient API intercepts pulling via HTTP boundaries.

### 2. Backend (`/backend`)
- **Framework:** Python, FastAPI pipeline, Pydantic Schema validations.
- **Core Orchestrator:** Asynchronous Decision Engine using algorithmic tradeoff scoring logic to recommend actionable routes based on margin decay limits.
- **Database:** SQLAlchemy ORM interfacing with a transaction-ledger-style SQLite database (`freshflow.db`). Contains persistent audit logs of every algorithmic disruption or intervention sequence.

---

## 🚀 Getting Started

To get a local development instance of the full platform running, both the Frontend and the Backend APIs need to be spawned simultaneously.

### 1. Backend Service (FastAPI)

```bash
# Navigate to the backend directory
cd backend

# Create and activate a Virtual Environment
python -m venv venv
source venv/Scripts/activate # Windows
# source venv/bin/activate   # Mac/Linux

# Install requirements
pip install -r requirements.txt

# Run migrations and start the fastAPI local server
python -m uvicorn app.main:app --reload --port 8000
```
> The API will now listen on `http://localhost:8000`. You can test by navigating to the live swagger documentation at `http://localhost:8000/docs`.

### 2. Frontend Interface (Next.js)

Open a new terminal window / prompt in the root of the project.

```bash
# Install node dependencies
npm install

# Start the Next.js development console
npm run dev
```

> Launch `http://localhost:3000` in your browser. The WebUI effortlessly connects to the Python API framework internally to supply telemetry!

---

## 📜 Legal & Licensing
Built for production. Refer to the internal documentation for distribution limitations on the API codebase.
