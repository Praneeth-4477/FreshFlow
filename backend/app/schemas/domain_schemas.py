from typing import List, Optional, Any, Dict
from pydantic import Field
from app.schemas.base import BaseSchema

# Location Schema
class LocationSchema(BaseSchema):
    id: str
    name: str
    location_type: str
    city: str
    address: Optional[str] = None
    latitude: float
    longitude: float
    capacity: int
    status: str
    total_inventory_units: Optional[int] = 0
    total_inventory_value: Optional[float] = 0.0
    daily_demand: Optional[float] = 0.0
    days_of_supply: Optional[float] = 0.0
    highest_risk_sku: Optional[str] = None
    expiry_risk: Optional[float] = 0.0
    stockout_risk: Optional[float] = 0.0
    critical_alert: Optional[str] = None

# Product Schema
class ProductSchema(BaseSchema):
    id: str
    sku: str
    name: str
    category: str
    unit: str
    base_price: float
    default_shelf_life_hours: int
    temperature_sensitive: bool
    required_temperature: Optional[float] = 4.0

# Batch Passport Schema
class FoodBatchSchema(BaseSchema):
    id: str
    batch_id: str = Field(..., alias="batchId")
    sku: str
    category: str
    origin: str
    current_location: str = Field(..., alias="currentLocation")
    quantity: int
    unit: str
    production_date: str = Field(..., alias="productionDate")
    expiry_date: str = Field(..., alias="expiryDate")
    remaining_shelf_life_hours: float = Field(..., alias="remainingShelfLifeHours")
    current_value: float = Field(..., alias="currentValue")
    wastage_probability: float = Field(..., alias="wastageProbability")
    demand_velocity: float = Field(..., alias="demandVelocity")
    recommended_destination: str = Field(..., alias="recommendedDestination")
    match_score: float = Field(..., alias="matchScore")
    temperature_history: Optional[List[Dict[str, Any]]] = None

# Inventory Item Schema
class InventoryItemSchema(BaseSchema):
    id: str
    batch_id: str = Field(..., alias="batchId")
    sku: str
    category: str
    location_id: str = Field(..., alias="locationId")
    location_name: str = Field(..., alias="locationName")
    quantity: int
    unit: str
    unit_cost: float = Field(..., alias="unitCost")
    unit_price: float = Field(..., alias="unitPrice")
    demand_per_day: float = Field(..., alias="demandPerDay")
    days_of_supply: float = Field(..., alias="daysOfSupply")
    shelf_life_hours: float = Field(..., alias="shelfLifeHours")
    expiry_date: str = Field(..., alias="expiryDate")
    production_date: str = Field(..., alias="productionDate")
    origin: str
    wastage_risk: float = Field(..., alias="wastageRisk")
    stockout_risk: float = Field(..., alias="stockoutRisk")
    status: str
    recommended_action: str = Field(..., alias="recommendedAction")
    stale_data: Optional[bool] = Field(False, alias="staleData")

# Decision Factor Schema
class DecisionFactorSchema(BaseSchema):
    name: str
    score: float
    description: str

# Decision Option Schema
class DecisionOptionSchema(BaseSchema):
    id: str
    action: str
    title: str
    expected_waste: int = Field(..., alias="expectedWaste")
    stockout_risk: float = Field(..., alias="stockoutRisk")
    cost_impact: float = Field(..., alias="costImpact")
    transport_hours: Optional[float] = Field(None, alias="transportHours")
    is_ai_selected: bool = Field(..., alias="isAiSelected")
    reason: str

# Transport Constraints Schema
class TransportConstraintsSchema(BaseSchema):
    route: str
    duration_hours: float = Field(..., alias="durationHours")
    feasible: bool
    infeasible_reason: Optional[str] = Field(None, alias="infeasibleReason")

# AI Recommendation / Decision Schema
class AIRecommendationSchema(BaseSchema):
    id: str
    timestamp: str
    sku: str
    batch_id: str = Field(..., alias="batchId")
    source_location: str = Field(..., alias="sourceLocation")
    destination_location: str = Field(..., alias="destinationLocation")
    action: str
    quantity: int
    urgency_score: float = Field(..., alias="urgencyScore")
    wastage_risk: float = Field(..., alias="wastageRisk")
    stockout_risk: float = Field(..., alias="stockoutRisk")
    confidence: float
    overall_score: float = Field(..., alias="overallScore")
    reason: str
    human_readable_why: str = Field(..., alias="humanReadableWhy")
    factors: List[DecisionFactorSchema] = Field(default_factory=list)
    alternatives: List[DecisionOptionSchema] = Field(default_factory=list)
    requires_approval: bool = Field(..., alias="requiresApproval")
    approval_status: str = Field(..., alias="approvalStatus")
    transport_constraints: TransportConstraintsSchema = Field(..., alias="transportConstraints")
    stale_data_issue: Optional[bool] = Field(False, alias="staleDataIssue")

# Route Schema
class TransportRouteSchema(BaseSchema):
    id: str
    source: str
    destination: str
    distance_km: float = Field(..., alias="distanceKm")
    transport_hours: float = Field(..., alias="transportHours")
    quantity: int
    estimated_cost: float = Field(..., alias="estimatedCost")
    remaining_shelf_life_hours: float = Field(..., alias="remainingShelfLifeHours")
    status: str
    rejection_reason: Optional[str] = Field(None, alias="rejectionReason")

# Pricing Schema
class PricingRecommendationSchema(BaseSchema):
    id: str
    sku: str
    batch_id: str = Field(..., alias="batchId")
    location: str
    current_price: float = Field(..., alias="currentPrice")
    remaining_shelf_life_hours: float = Field(..., alias="remainingShelfLifeHours")
    inventory_units: int = Field(..., alias="inventoryUnits")
    demand_velocity: float = Field(..., alias="demandVelocity")
    wastage_probability: float = Field(..., alias="wastageProbability")
    recommended_markdown_pct: float = Field(..., alias="recommendedMarkdownPct")
    recommended_price: float = Field(..., alias="recommendedPrice")
    expected_sell_through_pct: float = Field(..., alias="expectedSellThroughPct")
    expected_waste_without_discount: int = Field(..., alias="expectedWasteWithoutDiscount")
    expected_waste_with_discount: int = Field(..., alias="expectedWasteWithDiscount")
    expected_revenue_recovered: float = Field(..., alias="expectedRevenueRecovered")
    price_elasticity_data: List[Dict[str, Any]] = Field(..., alias="priceElasticityData")

# Agent Status & Activity Schemas
class AgentStatusSchema(BaseSchema):
    id: str
    name: str
    role: str
    status: str
    last_evaluation: str = Field(..., alias="lastEvaluation")
    confidence: float
    current_task: str = Field(..., alias="currentTask")

class AgentActivitySchema(BaseSchema):
    id: str
    timestamp: str
    agent_id: str = Field(..., alias="agentId")
    agent_name: str = Field(..., alias="agentName")
    message: str
    type: str

# Alert Schema
class AlertItemSchema(BaseSchema):
    id: str
    timestamp: str
    severity: str
    title: str
    description: str
    location: str
    sku: Optional[str] = None
    acknowledged: bool
    decision_id: Optional[str] = Field(None, alias="decisionId")

# Impact Metrics Schema
class ImpactMetricsSchema(BaseSchema):
    food_waste_prevented_kg: float = Field(..., alias="foodWastePreventedKg")
    cost_saved_inr: float = Field(..., alias="costSavedINR")
    stockouts_prevented: int = Field(..., alias="stockoutsPrevented")
    revenue_recovered_discounts_inr: float = Field(..., alias="revenueRecoveredDiscountsINR")
    unnecessary_shipments_avoided: int = Field(..., alias="unnecessaryShipmentsAvoided")
    co2_emissions_avoided_kg: float = Field(..., alias="co2EmissionsAvoidedKg")
    ai_impact_score: float = Field(..., alias="aiImpactScore")
    historical_data: List[Dict[str, Any]] = Field(..., alias="historicalData")
    score_breakdown: List[Dict[str, Any]] = Field(..., alias="scoreBreakdown")

# Simulation Schemas
class SimulationConfigSchema(BaseSchema):
    sku: str
    source_location: str = Field(..., alias="sourceLocation")
    destination_location: str = Field(..., alias="destinationLocation")
    quantity: int
    current_demand: float = Field(..., alias="currentDemand")
    shelf_life_hours: float = Field(..., alias="shelfLifeHours")
    transport_time_hours: float = Field(..., alias="transportTimeHours")
    disruption: Optional[str] = "None"

class MetricSetSchema(BaseSchema):
    expected_waste: int = Field(..., alias="expectedWaste")
    stockout_prob: float = Field(..., alias="stockoutProb")
    total_cost: float = Field(..., alias="totalCost")
    service_level: float = Field(..., alias="serviceLevel")
    carbon_impact_kg: float = Field(..., alias="carbonImpactKg")

class SimulationResultSchema(BaseSchema):
    scenario_name: str = Field(..., alias="scenarioName")
    baseline: MetricSetSchema
    ai_plan: MetricSetSchema = Field(..., alias="aiPlan")
    alternative: MetricSetSchema
    trajectory_72h: List[Dict[str, Any]] = Field(..., alias="trajectory72h")

# Dashboard Response Schema
class DashboardResponseSchema(BaseSchema):
    system_status: str = Field(..., alias="systemStatus")
    food_at_risk_units: int = Field(..., alias="foodAtRiskUnits")
    wastage_prevented_units: int = Field(..., alias="wastagePreventedUnits")
    cost_saved_inr: float = Field(..., alias="costSavedINR")
    stockouts_prevented: int = Field(..., alias="stockoutsPrevented")
    average_waste_risk: float = Field(..., alias="averageWasteRisk")
    active_decisions_count: int = Field(..., alias="activeDecisionsCount")
    locations: List[LocationSchema]
    top_decisions: List[AIRecommendationSchema] = Field(..., alias="topDecisions")
    agent_activities: List[AgentActivitySchema] = Field(..., alias="agentActivities")
