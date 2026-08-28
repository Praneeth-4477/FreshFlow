# FreshFlow AI: Hackathon Final Presentation

## Slide A | Problem & Solution
**Team Name:** [Insert Team Name]
**Team Members:** [Insert Names]

* **Problem Statement:** In the Fast-Moving Consumer Goods (FMCG) and fresh produce supply chain, vast amounts of inventory spoil in transit. Current logistics systems are rigid and manual; they lack the real-time intelligence to dynamically reroute shipments when unexpected delays or temperature spikes threaten the shelf-life of the cargo.
* **Who faces this problem?** Global distributors, supermarket chains, farmers, and logistics companies who suffer massive financial losses and contribute to global food waste due to supply chain blind spots.
* **Our Solution:** A 1-2 line pitch:
  *"FreshFlow AI is an Agentic command center that autonomously monitors real-time transit telemetry and fresh-produce shelf life, instantly calculating and executing dynamic rerouting strategies to save inventory before it spoils."*

---

## Slide B | Agentic AI 
* **What does the AI Agent do?**
  Rather than just displaying data, our AI acts as a 24/7 autonomous logistics manager. It actively hunts for anomalies (delays, spoilage risks) and intervenes to save the cargo.
* **Workflow (Goal → Think → Decide → Act → Result):**
  * **Goal:** Maximize fresh produce delivery yield and minimize spoilage.
  * **Think:** Ingests live telemetry (current location, delays) and cross-references it with specific Batch Passports (e.g., remaining shelf-life of tomatoes).
  * **Decide:** Calculates if the current route is *Infeasible*. Generates a secondary, fast-tracked route based on proximity to closer distribution centers.
  * **Act:** Formulates a diversion plan and flags it to the Logistics Dashboard for 1-click execution (or executes entirely autonomously based on RBAC permissions).
  * **Result:** The truck is dynamically rerouted in real-time, arriving at a closer facility and rescuing the batch.
* **Tools / APIs / MCP used:**
  * Custom `SimulateChaos` logic for real-time anomaly injection.
  * Backend routing engine evaluating `transport_hours` vs. `shelf_life`.
* **What happens autonomously?**
  The AI autonomously detects delays, calculates the expiry margin, invalidates the current destination, and outputs a viable, safe diversion route without manual human calculation.

---

## Slide C | How We Built It 
* **Simple Architecture Diagram:**
  [Client (React/Next.js)] <---> [REST API (Python/FastAPI)] <---> [Database (SQLite) & AI Router]
* **AI Agent / LLM:**
  The intelligence layer evaluates strictly typed "Batch Passports" and real-time state mutations to formulate logic-driven decisions.
* **Database / External Systems:**
  * Relational Database handling inventory tracking, live routes, and Multi-Role Access Control (RBAC). 
* **Key Technologies & Project Structure:**
  * **Frontend:** Next.js (React), Tailwind CSS, Lucide Icons. Features an enterprise-grade Light-Mode UX.
  * **Mapping API:** `react-leaflet` with OpenStreetMap CartoDB Tiles (bypassing corporate firewalls), featuring a custom `requestAnimationFrame` physical truck animation loop.
  * **Backend:** Python FastAPI for high-performance API endpoints, integrated with `python-jose`/`passlib` for strict JWT-based User/Role Authentication mapping.

---

## Slide D | Working Demo + Impact
* **Live Demo (The Flow):**
  1. Show the **Logistics Dashboard** tracking a healthy shipment to Vellore.
  2. Open the **Chaos Engine** and inject a severe Transit Delay.
  3. Show the dashboard instantly highlighting the route as **INFEASIBLE** (Red) because ETA exceeds shelf life.
  4. Showcase the AI generating a **Batch Passport** with an AI Mitigation Plan (Divert to nearest hub).
  5. Click to approve the mitigation, watching the Full-Screen Tracking Modal instantly update the animated route to the new saved destination.
* **Accuracy / Results:** Instantly calculates supply chain deviations down to the hour.
* **Innovation:** Taking standard GPS tracking and marrying it directly to biological shelf-life data via an AI brain.

---

## Slide E | Why Our Solution?
**Problem → Innovation → Impact**
The problem was rigid logistics; our innovation is biological-aware, agent-driven dynamic rerouting; the impact is a massive reduction in global food waste and reclaimed revenue.

* **What makes our solution different?**
  It isn't just a map that shows where things are. It perfectly marries the "Biological State" (Shelf Life) of the cargo with the "Physical State" (GPS/Time) of the logistics network.
* **Biggest achievement during the hackathon:**
  Building a seamless, highly-responsive enterprise command center from scratch with an integrated role-based authentication system, real-time map telemetry bounding, and an anomaly simulation engine to prove the AI's real-time capabilities.
* **What would we build next? (Optional)**
  IoT sensor integration for exact temperature readouts from inside the truck crates, fully automating the AI pipeline without needing manual override approvals.
