export type LocationStatus = 'HEALTHY' | 'WATCH' | 'AT_RISK' | 'CRITICAL';
export type DecisionAction = 'REDISTRIBUTE' | 'PRIORITIZE_SHIPMENT' | 'DISCOUNT' | 'REORDER' | 'HOLD';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'AUTO_EXECUTED';
export type RouteStatus = 'VIABLE' | 'RISKY' | 'INFEASIBLE';
export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'INFO';
export type ChaosDisruptionType = 
  | 'TRUCK_BREAKDOWN'
  | 'DEMAND_SPIKE'
  | 'SUPPLIER_DELAY'
  | 'COLD_STORAGE_FAILURE'
  | 'WAREHOUSE_CLOSURE'
  | 'ROUTE_BLOCKED'
  | 'MISSING_DATA';

export interface InventoryItem {
  id: string;
  batchId: string;
  sku: string;
  category: string;
  locationId: string;
  locationName: string;
  quantity: number;
  unit: string;
  unitCost: number;
  unitPrice: number;
  demandPerDay: number;
  daysOfSupply: number;
  shelfLifeHours: number;
  expiryDate: string;
  productionDate: string;
  origin: string;
  wastageRisk: number; // 0-100
  stockoutRisk: number; // 0-100
  status: LocationStatus;
  recommendedAction: string;
  staleData?: boolean;
}

export interface FoodBatch {
  batchId: string;
  sku: string;
  category: string;
  origin: string;
  currentLocation: string;
  quantity: number;
  unit: string;
  productionDate: string;
  expiryDate: string;
  remainingShelfLifeHours: number;
  currentValue: number;
  wastageProbability: number;
  demandVelocity: number;
  recommendedDestination: string;
  matchScore: number;
  temperatureHistory?: { time: string; temp: number }[];
}

export interface LocationInfo {
  id: string;
  name: string;
  type: 'Distribution Center' | 'Warehouse' | 'Store';
  city: string;
  coordinates: { lat: number; lng: number };
  totalInventoryUnits: number;
  totalInventoryValue: number;
  dailyDemand: number;
  daysOfSupply: number;
  highestRiskSku: string;
  expiryRisk: number;
  stockoutRisk: number;
  status: LocationStatus;
  criticalAlert?: string;
}

export interface DecisionFactor {
  name: string;
  score: number; // 0-100
  description: string;
}

export interface DecisionOption {
  id: 'A' | 'B' | 'C';
  action: DecisionAction;
  title: string;
  expectedWaste: number;
  stockoutRisk: number;
  costImpact: number;
  transportHours?: number;
  isAiSelected: boolean;
  reason: string;
}

export interface AIRecommendation {
  id: string;
  timestamp: string;
  sku: string;
  batchId: string;
  sourceLocation: string;
  destinationLocation: string;
  action: DecisionAction;
  quantity: number;
  urgencyScore: number;
  wastageRisk: number;
  stockoutRisk: number;
  confidence: number;
  overallScore: number;
  reason: string;
  humanReadableWhy: string;
  factors: DecisionFactor[];
  alternatives: DecisionOption[];
  requiresApproval: boolean;
  approvalStatus: ApprovalStatus;
  transportConstraints: {
    route: string;
    durationHours: number;
    feasible: boolean;
    infeasibleReason?: string;
  };
  staleDataIssue?: boolean;
}

export interface TransportRoute {
  id: string;
  source: string;
  destination: string;
  distanceKm: number;
  transportHours: number;
  quantity: number;
  estimatedCost: number;
  remainingShelfLifeHours: number;
  status: RouteStatus;
  rejectionReason?: string;
}

export interface SimulationConfig {
  sku: string;
  sourceLocation: string;
  destinationLocation: string;
  quantity: number;
  currentDemand: number;
  shelfLifeHours: number;
  transportTimeHours: number;
  disruption: string;
}

export interface MetricSet {
  expectedWaste: number;
  stockoutProb: number;
  totalCost: number;
  serviceLevel: number;
  carbonImpactKg: number;
}

export interface SimulationResult {
  scenarioName: string;
  baseline: MetricSet;
  aiPlan: MetricSet;
  alternative: MetricSet;
  trajectory72h: { hour: string; current: number; noAction: number; aiIntervention: number }[];
}

export interface PricingRecommendation {
  id: string;
  sku: string;
  batchId: string;
  location: string;
  currentPrice: number;
  remainingShelfLifeHours: number;
  inventoryUnits: number;
  demandVelocity: number;
  wastageProbability: number;
  recommendedMarkdownPct: number;
  recommendedPrice: number;
  expectedSellThroughPct: number;
  expectedWasteWithoutDiscount: number;
  expectedWasteWithDiscount: number;
  expectedRevenueRecovered: number;
  priceElasticityData: { price: number; sellThrough: number; revenue: number }[];
}

export interface AgentStatus {
  id: string;
  name: string;
  role: string;
  status: 'ACTIVE' | 'EVALUATING' | 'IDLE' | 'ALERT';
  lastEvaluation: string;
  confidence: number;
  currentTask: string;
}

export interface AgentActivity {
  id: string;
  timestamp: string;
  agentId: string;
  agentName: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'action';
}

export interface AlertItem {
  id: string;
  timestamp: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  location: string;
  sku?: string;
  acknowledged: boolean;
  decisionId?: string;
}

export interface ImpactMetrics {
  foodWastePreventedKg: number;
  costSavedINR: number;
  stockoutsPrevented: number;
  revenueRecoveredDiscountsINR: number;
  unnecessaryShipmentsAvoided: number;
  co2EmissionsAvoidedKg: number;
  aiImpactScore: number;
  historicalData: { month: string; wastePreventedKg: number; costSavedINR: number; stockoutsPrevented: number }[];
  scoreBreakdown: { category: string; score: number }[];
}
