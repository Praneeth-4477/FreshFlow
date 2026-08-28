from typing import TypedDict, Any, List

class FreshFlowState(TypedDict):
    """
    State object for the LangGraph orchestrator.
    This maintains the structured context passed between agents.
    """
    product_id: str
    location_id: str
    
    # Deterministic State
    demand_data: dict[str, Any]
    inventory_data: dict[str, Any]
    shelf_life_data: dict[str, Any]
    logistics_data: dict[str, Any]
    risk_data: dict[str, Any]
    pricing_data: dict[str, Any]
    procurement_data: dict[str, Any]
    
    # Decisions
    candidate_actions: List[dict]
    final_decision: dict[str, Any]
    
    # Meta / Tracing
    messages: List[str]
    status: str
