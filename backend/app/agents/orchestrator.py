from langgraph.graph import StateGraph, START, END
from sqlalchemy.orm import Session

from app.core.config import settings
from app.agents.state import FreshFlowState
from app.agents.demand_agent import DemandAgent
from app.agents.inventory_agent import InventoryAgent
from app.agents.logistics_agent import LogisticsAgent
from app.agents.pricing_agent import PricingAgent
from app.agents.procurement_agent import ProcurementAgent
from app.agents.risk_agent import RiskAgent
from app.agents.shelf_life_agent import ShelfLifeAgent
from app.engine.decision_engine import DecisionEngine
from app.engine.llm import get_llm_chain
from app.models.event import SystemEvent
import json


class DecisionOrchestrator:
    name = "Decision Orchestrator"
    role = "Master Orchestrator"

    def run_pipeline(self, db: Session) -> dict:
        
        def demand_node(state: FreshFlowState):
            res = DemandAgent().run(db, state.get("product_id", "prod-milk"), state.get("location_id", "loc-vel"))
            state["demand_data"] = res
            return state

        def inventory_node(state: FreshFlowState):
            res = InventoryAgent().run(db)
            state["inventory_data"] = res
            return state
            
        def shelf_life_node(state: FreshFlowState):
            res = ShelfLifeAgent().run(db, "batch-milk-1")
            state["shelf_life_data"] = res
            return state
            
        def logistics_node(state: FreshFlowState):
            res = LogisticsAgent().run(db)
            state["logistics_data"] = res
            return state
            
        def pricing_node(state: FreshFlowState):
            res = PricingAgent().run(db)
            state["pricing_data"] = res
            return state
            
        def procurement_node(state: FreshFlowState):
            res = ProcurementAgent().run(db)
            state["procurement_data"] = res
            return state
            
        def risk_node(state: FreshFlowState):
            res = RiskAgent().run(db)
            state["risk_data"] = res
            return state

        def candidate_node(state: FreshFlowState):
            candidates = DecisionEngine.generate_candidates(db, state.get("product_id"))
            state["candidate_actions"] = candidates
            return state

        def llm_reasoning_node(state: FreshFlowState):
            llm_chain = get_llm_chain(settings.LLM_PROVIDER)
            
            # Formulate the prompt for the LLM
            prompt = f"Product ID: {state.get('product_id')}\n"
            prompt += f"Demand Velocity: {state.get('demand_data', {}).get('forecast_daily_demand')} per day\n"
            prompt += f"Available Candidates:\n"
            for c in state.get('candidate_actions', []):
                prompt += f"- Action: {c['action']}, Quantity: {c.get('quantity', 0)}, "
                prompt += f"Cost: {c.get('transport_cost', 0)}\n"
                prompt += f"  Fallback Reason: {c.get('human_readable_why', '')}\n"
                
            prompt += "\nSelect the best option from the candidate list."
            
            # Invoke the mock or real LLM
            response = llm_chain.invoke(prompt)
            
            state["final_decision"] = {
                "selected_action": response.selected_action,
                "justification": response.justification
            }
            return state

        def decision_node(state: FreshFlowState):
            decision_info = state["final_decision"]
            decisions_saved = DecisionEngine.persist_decision(
                db=db,
                candidates=state.get("candidate_actions", []),
                selected_action_key=decision_info.get("selected_action", "HOLD"),
                justification=decision_info.get("justification", "Default AI justification."),
                product_id=state.get("product_id")
            )
            state["final_decision"]["decisions_generated"] = len(decisions_saved)
            
            # Record System Event
            event = SystemEvent(
                event_type="REPLAN_COMPLETED",
                agent_name=self.name,
                message=f"Decision Orchestrator completed LLM pipeline. Selected Action: {decision_info.get('selected_action')}."
            )
            db.add(event)
            db.commit()
            return state

        workflow = StateGraph(FreshFlowState)

        workflow.add_node("demand", demand_node)
        workflow.add_node("inventory", inventory_node)
        workflow.add_node("shelf_life", shelf_life_node)
        workflow.add_node("logistics", logistics_node)
        workflow.add_node("pricing", pricing_node)
        workflow.add_node("procurement", procurement_node)
        workflow.add_node("risk", risk_node)
        workflow.add_node("candidate", candidate_node)
        workflow.add_node("llm_reasoning", llm_reasoning_node)
        workflow.add_node("decision", decision_node)

        # Sequential flow to gather context
        workflow.add_edge(START, "demand")
        workflow.add_edge("demand", "inventory")
        workflow.add_edge("inventory", "shelf_life")
        workflow.add_edge("shelf_life", "logistics")
        workflow.add_edge("logistics", "pricing")
        workflow.add_edge("pricing", "procurement")
        workflow.add_edge("procurement", "risk")
        workflow.add_edge("risk", "candidate")
        workflow.add_edge("candidate", "llm_reasoning")
        workflow.add_edge("llm_reasoning", "decision")
        workflow.add_edge("decision", END)

        app_graph = workflow.compile()

        # Get product id correctly for tests
        target_product_id = DecisionEngine.get_default_product(db, "prod-milk")
        if not target_product_id:
            target_product_id = "prod-milk"

        initial_state = FreshFlowState(
            product_id=target_product_id,
            location_id="loc-vel",
            demand_data={},
            inventory_data={},
            shelf_life_data={},
            logistics_data={},
            pricing_data={},
            procurement_data={},
            risk_data={},
            candidate_actions=[],
            final_decision={},
            messages=[],
            status="INITIALIZED"
        )
        
        final_state = app_graph.invoke(initial_state)

        return {
            "master_orchestrator": self.name,
            "status": "ACTIVE",
            "confidence": 96.0,
            "sub_agents_evaluated": 7,
            "decisions_generated": final_state["final_decision"].get("decisions_generated", 0)
        }
