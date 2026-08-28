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

## 🏗 System Architecture & Intelligence

FreshFlow AI leverages a sophisticated, highly decoupled architecture blending deterministic systems with an advanced multi-agent orchestrator.

### 🧠 AI & Multi-Agent Framework (Backend)
- **LangGraph Orchestrator:** Acts as the cognitive engine, structurally managing execution paths across the multi-agent hive.
- **7-Agent Autonomous Swarm:** Utilizes specialized micro-agents—including *DemandAgent*, *InventoryAgent*, *ShelfLifeAgent*, *LogisticsAgent*, *PricingAgent*, *ProcurementAgent*, and *RiskAgent*—to concurrently process disjoint supply chain signals and reach a deterministic consensus.
- **Algorithmic Tradeoff Engine:** Processes dynamic edge scenarios (like *Cold Storage Failures* or *Transit Delays*) through an asynchronous evaluation pipeline that mathematically scores expected waste vs. transit costs.
- **Persistent Audit Ledger:** Built on **FastAPI**, **SQLAlchemy ORM**, and **SQLite/PostgreSQL**. Every autonomous action, simulated disruption, or dynamic markdown is securely logged in a ledger table for compliance and algorithmic explainability.

### 🗺 Geospatial Intelligence & UI (Frontend)
- **Real-Time Topology Renders:** The **Next.js 14** & **React** frontend leverages interactive **Geospatial Intelligence** (`react-simple-maps`) to visually map out South Indian supply routes. It inherently computes route feasibility matrices based precisely on live coordinate proximity.
- **High-Fidelity Telemetry:** Fully interactive UI components designed using **Tailwind CSS** and dynamic graphing (`recharts`) to present deeply complex 72-hour decay trajectories and financial multi-strategy tradeoff matrixes. 
- **Resilient Polling:** Decoupled Context API streams seamlessly intercept backend server changes, automatically shielding the user from latency using client-calculated data fallbacks.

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
