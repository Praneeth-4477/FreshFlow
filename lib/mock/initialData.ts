import {
  InventoryItem,
  FoodBatch,
  LocationInfo,
  AIRecommendation,
  TransportRoute,
  PricingRecommendation,
  AgentStatus,
  AgentActivity,
  AlertItem,
  ImpactMetrics,
  SimulationResult
} from '../types';

export const INITIAL_LOCATIONS: LocationInfo[] = [
  {
    id: 'loc-blr',
    name: 'Bangalore Distribution Center',
    type: 'Distribution Center',
    city: 'Bangalore',
    coordinates: { lat: 12.9716, lng: 77.5946 },
    totalInventoryUnits: 8200,
    totalInventoryValue: 1240000,
    dailyDemand: 1500,
    daysOfSupply: 5.4,
    highestRiskSku: 'Fresh Milk 1L (#MILK-4821)',
    expiryRisk: 42,
    stockoutRisk: 12,
    status: 'WATCH',
    criticalAlert: 'Surplus milk batch (800 units) expiring in 18 hours'
  },
  {
    id: 'loc-vel',
    name: 'Vellore Store',
    type: 'Store',
    city: 'Vellore',
    coordinates: { lat: 12.9165, lng: 79.1325 },
    totalInventoryUnits: 100,
    totalInventoryValue: 8500,
    dailyDemand: 300,
    daysOfSupply: 0.33,
    highestRiskSku: 'Fresh Milk 1L',
    expiryRisk: 15,
    stockoutRisk: 94,
    status: 'CRITICAL',
    criticalAlert: 'Imminent stockout in 8 hours for Fresh Milk 1L'
  },
  {
    id: 'loc-maa',
    name: 'Chennai Central Warehouse',
    type: 'Warehouse',
    city: 'Chennai',
    coordinates: { lat: 13.0827, lng: 80.2707 },
    totalInventoryUnits: 5400,
    totalInventoryValue: 780000,
    dailyDemand: 820,
    daysOfSupply: 3.6,
    highestRiskSku: 'Artisan Bread 400g',
    expiryRisk: 78,
    stockoutRisk: 34,
    status: 'WATCH',
    criticalAlert: 'Stale demand telemetry received 7h ago'
  },
  {
    id: 'loc-hyd',
    name: 'Hyderabad Distribution Center',
    type: 'Distribution Center',
    city: 'Hyderabad',
    coordinates: { lat: 17.385, lng: 78.4867 },
    totalInventoryUnits: 9800,
    totalInventoryValue: 1850000,
    dailyDemand: 1800,
    daysOfSupply: 4.8,
    highestRiskSku: 'Organic Apples 1kg',
    expiryRisk: 28,
    stockoutRisk: 8,
    status: 'HEALTHY'
  },
  {
    id: 'loc-cbe',
    name: 'Coimbatore Store',
    type: 'Store',
    city: 'Coimbatore',
    coordinates: { lat: 11.0168, lng: 76.9558 },
    totalInventoryUnits: 1200,
    totalInventoryValue: 145000,
    dailyDemand: 210,
    daysOfSupply: 2.9,
    highestRiskSku: 'Basmati Rice 5kg',
    expiryRisk: 12,
    stockoutRisk: 42,
    status: 'HEALTHY'
  },
  {
    id: 'loc-pny',
    name: 'Pondicherry Store',
    type: 'Store',
    city: 'Pondicherry',
    coordinates: { lat: 11.9416, lng: 79.8083 },
    totalInventoryUnits: 850,
    totalInventoryValue: 92000,
    dailyDemand: 180,
    daysOfSupply: 2.5,
    highestRiskSku: 'Cottage Cheese 200g',
    expiryRisk: 64,
    stockoutRisk: 22,
    status: 'WATCH'
  }
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'inv-1',
    batchId: 'MILK-4821',
    sku: 'Fresh Milk 1L',
    category: 'Dairy',
    locationId: 'loc-vel',
    locationName: 'Vellore Store',
    quantity: 100,
    unit: 'units',
    unitCost: 45,
    unitPrice: 60,
    demandPerDay: 300,
    daysOfSupply: 0.33,
    shelfLifeHours: 18,
    expiryDate: '2026-08-28 09:00',
    productionDate: '2026-08-25 09:00',
    origin: 'Bangalore Dairy Farm',
    wastageRisk: 87,
    stockoutRisk: 94,
    status: 'CRITICAL',
    recommendedAction: 'REDISTRIBUTE 600 UNITS FROM BANGALORE',
    staleData: true
  },
  {
    id: 'inv-2',
    batchId: 'MILK-4820',
    sku: 'Fresh Milk 1L',
    category: 'Dairy',
    locationId: 'loc-blr',
    locationName: 'Bangalore Distribution Center',
    quantity: 800,
    unit: 'units',
    unitCost: 45,
    unitPrice: 60,
    demandPerDay: 150,
    daysOfSupply: 5.33,
    shelfLifeHours: 72,
    expiryDate: '2026-08-30 15:00',
    productionDate: '2026-08-26 15:00',
    origin: 'Bangalore Dairy Farm',
    wastageRisk: 74,
    stockoutRisk: 5,
    status: 'WATCH',
    recommendedAction: 'REDISTRIBUTE 600 UNITS TO VELLORE'
  },
  {
    id: 'inv-3',
    batchId: 'YOG-9921',
    sku: 'Greek Yogurt 400g',
    category: 'Dairy',
    locationId: 'loc-blr',
    locationName: 'Bangalore Distribution Center',
    quantity: 650,
    unit: 'units',
    unitCost: 55,
    unitPrice: 80,
    demandPerDay: 120,
    daysOfSupply: 5.4,
    shelfLifeHours: 14,
    expiryDate: '2026-08-28 05:00',
    productionDate: '2026-08-21 05:00',
    origin: 'Nandi Dairy Plant',
    wastageRisk: 86,
    stockoutRisk: 10,
    status: 'AT_RISK',
    recommendedAction: 'APPLY 25% DYNAMIC DISCOUNT'
  },
  {
    id: 'inv-4',
    batchId: 'BRD-3312',
    sku: 'Artisan Bread 400g',
    category: 'Bakery',
    locationId: 'loc-maa',
    locationName: 'Chennai Central Warehouse',
    quantity: 420,
    unit: 'units',
    unitCost: 30,
    unitPrice: 50,
    demandPerDay: 200,
    daysOfSupply: 2.1,
    shelfLifeHours: 24,
    expiryDate: '2026-08-28 15:00',
    productionDate: '2026-08-26 15:00',
    origin: 'Chennai Bakers Co.',
    wastageRisk: 81,
    stockoutRisk: 45,
    status: 'AT_RISK',
    recommendedAction: 'PRIORITIZE SHIPMENT TO STORES',
    staleData: true
  },
  {
    id: 'inv-5',
    batchId: 'APP-7714',
    sku: 'Organic Apples 1kg',
    category: 'Produce',
    locationId: 'loc-hyd',
    locationName: 'Hyderabad Distribution Center',
    quantity: 1200,
    unit: 'bags',
    unitCost: 110,
    unitPrice: 160,
    demandPerDay: 300,
    daysOfSupply: 4.0,
    shelfLifeHours: 168,
    expiryDate: '2026-09-03 12:00',
    productionDate: '2026-08-24 12:00',
    origin: 'Kashmir Orchards',
    wastageRisk: 43,
    stockoutRisk: 12,
    status: 'HEALTHY',
    recommendedAction: 'HOLD INVENTORY'
  },
  {
    id: 'inv-6',
    batchId: 'RIC-5011',
    sku: 'Basmati Rice 5kg',
    category: 'Grains',
    locationId: 'loc-cbe',
    locationName: 'Coimbatore Store',
    quantity: 85,
    unit: 'bags',
    unitCost: 350,
    unitPrice: 480,
    demandPerDay: 30,
    daysOfSupply: 2.8,
    shelfLifeHours: 2160,
    expiryDate: '2026-11-25 00:00',
    productionDate: '2026-08-01 00:00',
    origin: 'Punjab Grains',
    wastageRisk: 10,
    stockoutRisk: 65,
    status: 'HEALTHY',
    recommendedAction: 'REORDER 100 UNITS'
  },
  {
    id: 'inv-7',
    batchId: 'CHE-1190',
    sku: 'Cottage Cheese 200g',
    category: 'Dairy',
    locationId: 'loc-pny',
    locationName: 'Pondicherry Store',
    quantity: 140,
    unit: 'units',
    unitCost: 65,
    unitPrice: 95,
    demandPerDay: 45,
    daysOfSupply: 3.1,
    shelfLifeHours: 36,
    expiryDate: '2026-08-29 03:00',
    productionDate: '2026-08-25 03:00',
    origin: 'Coimbatore Farms',
    wastageRisk: 68,
    stockoutRisk: 30,
    status: 'WATCH',
    recommendedAction: 'APPLY 15% DISCOUNT'
  }
];

export const INITIAL_FOOD_BATCHES: FoodBatch[] = [
  {
    batchId: 'MILK-4821',
    sku: 'Fresh Milk 1L',
    category: 'Dairy',
    origin: 'Bangalore Dairy Farm',
    currentLocation: 'Bangalore Distribution Center',
    quantity: 800,
    unit: 'units',
    productionDate: '2026-08-26 15:00',
    expiryDate: '2026-08-30 15:00',
    remainingShelfLifeHours: 18,
    currentValue: 48000,
    wastageProbability: 87,
    demandVelocity: 300,
    recommendedDestination: 'Vellore Store',
    matchScore: 94,
    temperatureHistory: [
      { time: '00:00', temp: 3.2 },
      { time: '04:00', temp: 3.4 },
      { time: '08:00', temp: 3.1 },
      { time: '12:00', temp: 3.5 }
    ]
  },
  {
    batchId: 'YOG-9921',
    sku: 'Greek Yogurt 400g',
    category: 'Dairy',
    origin: 'Nandi Dairy Plant',
    currentLocation: 'Bangalore Distribution Center',
    quantity: 650,
    unit: 'units',
    productionDate: '2026-08-21 05:00',
    expiryDate: '2026-08-28 05:00',
    remainingShelfLifeHours: 14,
    currentValue: 52000,
    wastageProbability: 86,
    demandVelocity: 120,
    recommendedDestination: 'Bangalore Store Retail',
    matchScore: 88
  }
];

export const INITIAL_DECISIONS: AIRecommendation[] = [
  {
    id: 'dec-1',
    timestamp: '12 seconds ago',
    sku: 'Fresh Milk 1L',
    batchId: 'MILK-4821',
    sourceLocation: 'Bangalore Distribution Center',
    destinationLocation: 'Vellore Store',
    action: 'REDISTRIBUTE',
    quantity: 600,
    urgencyScore: 94,
    wastageRisk: 87,
    stockoutRisk: 94,
    confidence: 94,
    overallScore: 91,
    reason: 'Prevent imminent Vellore stockout (0.33 days of supply) and utilize Bangalore surplus batch expiring in 18h.',
    humanReadableWhy: 'Vellore is projected to stock out in approximately 8 hours. Bangalore currently has 800 surplus units with 18 hours of shelf life remaining. Transportation takes approximately 6.5 hours, making redistribution preferable to emergency procurement.',
    factors: [
      { name: 'Shelf life risk', score: 87, description: 'Batch has 18 hours left before expiration' },
      { name: 'Demand urgency', score: 94, description: 'Vellore stockout projected in 8 hours' },
      { name: 'Transport feasibility', score: 82, description: '6.5h route leaves 11.5h buffer' },
      { name: 'Surplus availability', score: 96, description: 'Bangalore has 800 surplus units' },
      { name: 'Economic benefit', score: 88, description: 'Recover ₹36,000 potential loss' }
    ],
    alternatives: [
      {
        id: 'A',
        action: 'HOLD',
        title: 'Option A: Do Nothing',
        expectedWaste: 620,
        stockoutRisk: 96,
        costImpact: 31000,
        isAiSelected: false,
        reason: 'Results in 620 spoiled units in Bangalore and total stockout in Vellore store.'
      },
      {
        id: 'B',
        action: 'REORDER',
        title: 'Option B: Emergency Reorder',
        expectedWaste: 420,
        stockoutRisk: 10,
        costImpact: 18500,
        isAiSelected: false,
        reason: 'High procurement cost and does not resolve existing Bangalore surplus expiration.'
      },
      {
        id: 'C',
        action: 'REDISTRIBUTE',
        title: 'Option C: Redistribute 600 Units',
        expectedWaste: 40,
        stockoutRisk: 4,
        costImpact: 4200,
        transportHours: 6.5,
        isAiSelected: true,
        reason: 'Best combined score across waste reduction, cost savings, and transport safety.'
      }
    ],
    requiresApproval: true,
    approvalStatus: 'PENDING',
    transportConstraints: {
      route: 'Bangalore DC → Vellore Store',
      durationHours: 6.5,
      feasible: true
    },
    staleDataIssue: true
  },
  {
    id: 'dec-2',
    timestamp: '45 seconds ago',
    sku: 'Greek Yogurt 400g',
    batchId: 'YOG-9921',
    sourceLocation: 'Bangalore Distribution Center',
    destinationLocation: 'Bangalore Store Retail',
    action: 'DISCOUNT',
    quantity: 650,
    urgencyScore: 86,
    wastageRisk: 86,
    stockoutRisk: 10,
    confidence: 91,
    overallScore: 85,
    reason: 'Short remaining shelf life (14h) requires price incentive to achieve 91% sell-through.',
    humanReadableWhy: 'Greek Yogurt batch #YOG-9921 has 14 hours remaining. At regular price (₹80), velocity is insufficient to clear 650 units. A 25% discount boosts demand velocity by +180%.',
    factors: [
      { name: 'Shelf life risk', score: 86, description: '14 hours until expiration' },
      { name: 'Demand elasticity', score: 92, description: 'High demand responsiveness to 25% markdown' },
      { name: 'Revenue recovery', score: 84, description: 'Recover ₹39,000 revenue vs ₹52,000 loss' }
    ],
    alternatives: [
      { id: 'A', action: 'HOLD', title: 'Option A: No Markdown', expectedWaste: 340, stockoutRisk: 5, costImpact: 27200, isAiSelected: false, reason: 'High waste' },
      { id: 'B', action: 'DISCOUNT', title: 'Option B: 25% Discount', expectedWaste: 48, stockoutRisk: 2, costImpact: 3900, isAiSelected: true, reason: 'Maximizes net profit recovery' }
    ],
    requiresApproval: false,
    approvalStatus: 'AUTO_EXECUTED',
    transportConstraints: {
      route: 'Local Store Movement',
      durationHours: 0.5,
      feasible: true
    }
  },
  {
    id: 'dec-3',
    timestamp: '2 minutes ago',
    sku: 'Artisan Bread 400g',
    batchId: 'BRD-3312',
    sourceLocation: 'Chennai Central Warehouse',
    destinationLocation: 'Chennai North Store',
    action: 'PRIORITIZE_SHIPMENT',
    quantity: 420,
    urgencyScore: 81,
    wastageRisk: 81,
    stockoutRisk: 45,
    confidence: 88,
    overallScore: 82,
    reason: 'Expedite delivery to retail stores before 24h expiration window closes.',
    humanReadableWhy: 'Fresh bread batch in Chennai central depot needs immediate dispatch to retail stores to maximize shelf presentation before tomorrow morning.',
    factors: [
      { name: 'Shelf life risk', score: 81, description: '24h remaining' },
      { name: 'Dispatch readiness', score: 89, description: 'Truck pre-allocated' }
    ],
    alternatives: [],
    requiresApproval: false,
    approvalStatus: 'AUTO_EXECUTED',
    transportConstraints: {
      route: 'Chennai Depot → North Store',
      durationHours: 1.2,
      feasible: true
    }
  },
  {
    id: 'dec-4',
    timestamp: '5 minutes ago',
    sku: 'Organic Apples 1kg',
    batchId: 'APP-7714',
    sourceLocation: 'Hyderabad Distribution Center',
    destinationLocation: 'Hyderabad DC',
    action: 'HOLD',
    quantity: 1200,
    urgencyScore: 43,
    wastageRisk: 43,
    stockoutRisk: 12,
    confidence: 96,
    overallScore: 78,
    reason: 'Healthy shelf life (7 days) and steady demand. No action required.',
    humanReadableWhy: 'Batch #APP-7714 is stable with optimal cold storage conditions.',
    factors: [
      { name: 'Shelf life risk', score: 20, description: '7 days remaining' }
    ],
    alternatives: [],
    requiresApproval: false,
    approvalStatus: 'AUTO_EXECUTED',
    transportConstraints: {
      route: 'N/A',
      durationHours: 0,
      feasible: true
    }
  },
  {
    id: 'dec-5',
    timestamp: '12 minutes ago',
    sku: 'Basmati Rice 5kg',
    batchId: 'RIC-5011',
    sourceLocation: 'Punjab Supplier Depot',
    destinationLocation: 'Coimbatore Store',
    action: 'REORDER',
    quantity: 100,
    urgencyScore: 31,
    wastageRisk: 10,
    stockoutRisk: 65,
    confidence: 92,
    overallScore: 75,
    reason: 'Replenish stock before expected stockout in 3 days.',
    humanReadableWhy: 'Standard inventory replenishment order triggered by safety stock threshold.',
    factors: [
      { name: 'Stockout risk', score: 65, description: 'Stockout projected in 2.8 days' }
    ],
    alternatives: [],
    requiresApproval: false,
    approvalStatus: 'AUTO_EXECUTED',
    transportConstraints: {
      route: 'Punjab → Coimbatore Rail',
      durationHours: 36,
      feasible: true
    }
  }
];

export const INITIAL_ROUTES: TransportRoute[] = [
  {
    id: 'rt-blr-vel',
    source: 'Bangalore Distribution Center',
    destination: 'Vellore Store',
    distanceKm: 212,
    transportHours: 6.5,
    quantity: 600,
    estimatedCost: 4200,
    remainingShelfLifeHours: 18,
    status: 'VIABLE'
  },
  {
    id: 'rt-hyd-vel',
    source: 'Hyderabad Distribution Center',
    destination: 'Vellore Store',
    distanceKm: 575,
    transportHours: 11.5,
    quantity: 600,
    estimatedCost: 8900,
    remainingShelfLifeHours: 8,
    status: 'INFEASIBLE',
    rejectionReason: 'Food is expected to expire (8h shelf life) before reaching destination (11.5h transport).'
  },
  {
    id: 'rt-cbe-vel',
    source: 'Coimbatore Store',
    destination: 'Vellore Store',
    distanceKm: 380,
    transportHours: 7.8,
    quantity: 300,
    estimatedCost: 5600,
    remainingShelfLifeHours: 24,
    status: 'VIABLE'
  },
  {
    id: 'rt-blr-cbe',
    source: 'Bangalore Distribution Center',
    destination: 'Coimbatore Store',
    distanceKm: 365,
    transportHours: 7.2,
    quantity: 400,
    estimatedCost: 5200,
    remainingShelfLifeHours: 48,
    status: 'VIABLE'
  },
  {
    id: 'rt-maa-pny',
    source: 'Chennai Central Warehouse',
    destination: 'Pondicherry Store',
    distanceKm: 150,
    transportHours: 3.2,
    quantity: 250,
    estimatedCost: 2800,
    remainingShelfLifeHours: 14,
    status: 'RISKY',
    rejectionReason: 'Narrow margin: 3.2h transport leaves only 10.8h store shelf buffer.'
  }
];

export const INITIAL_PRICING: PricingRecommendation[] = [
  {
    id: 'pr-1',
    sku: 'Greek Yogurt 400g',
    batchId: 'YOG-9921',
    location: 'Bangalore Distribution Center',
    currentPrice: 80,
    remainingShelfLifeHours: 14,
    inventoryUnits: 650,
    demandVelocity: 120,
    wastageProbability: 86,
    recommendedMarkdownPct: 25,
    recommendedPrice: 60,
    expectedSellThroughPct: 91,
    expectedWasteWithoutDiscount: 340,
    expectedWasteWithDiscount: 48,
    expectedRevenueRecovered: 22400,
    priceElasticityData: [
      { price: 80, sellThrough: 42, revenue: 21840 },
      { price: 72, sellThrough: 65, revenue: 30420 },
      { price: 60, sellThrough: 91, revenue: 35490 },
      { price: 50, sellThrough: 98, revenue: 31850 }
    ]
  },
  {
    id: 'pr-2',
    sku: 'Cottage Cheese 200g',
    batchId: 'CHE-1190',
    location: 'Pondicherry Store',
    currentPrice: 95,
    remainingShelfLifeHours: 36,
    inventoryUnits: 140,
    demandVelocity: 45,
    wastageProbability: 68,
    recommendedMarkdownPct: 15,
    recommendedPrice: 80.75,
    expectedSellThroughPct: 88,
    expectedWasteWithoutDiscount: 60,
    expectedWasteWithDiscount: 16,
    expectedRevenueRecovered: 9932,
    priceElasticityData: [
      { price: 95, sellThrough: 57, revenue: 7581 },
      { price: 85, sellThrough: 78, revenue: 9282 },
      { price: 80.75, sellThrough: 88, revenue: 9932 },
      { price: 70, sellThrough: 96, revenue: 9408 }
    ]
  }
];

export const INITIAL_AGENTS: AgentStatus[] = [
  {
    id: 'agent-master',
    name: 'Decision Orchestrator',
    role: 'Master Orchestrator',
    status: 'ACTIVE',
    lastEvaluation: '12 seconds ago',
    confidence: 96,
    currentTask: 'Synthesizing multi-agent inputs for Vellore milk redistribution'
  },
  {
    id: 'agent-demand',
    name: 'Demand Forecast Agent',
    role: 'Demand Prediction',
    status: 'ACTIVE',
    lastEvaluation: '8 seconds ago',
    confidence: 92,
    currentTask: 'Evaluating weekend demand velocity spike in Vellore (+40%)'
  },
  {
    id: 'agent-inventory',
    name: 'Inventory Analysis Agent',
    role: 'Stock Monitoring',
    status: 'ACTIVE',
    lastEvaluation: '15 seconds ago',
    confidence: 95,
    currentTask: 'Tracking 620 surplus milk units across 6 regional nodes'
  },
  {
    id: 'agent-shelflife',
    name: 'Shelf-Life Agent',
    role: 'Expiry & Freshness',
    status: 'ACTIVE',
    lastEvaluation: '5 seconds ago',
    confidence: 98,
    currentTask: 'Monitoring batch #MILK-4821 freshness decay curve'
  },
  {
    id: 'agent-logistics',
    name: 'Logistics Agent',
    role: 'Route & Transport',
    status: 'EVALUATING',
    lastEvaluation: '2 seconds ago',
    confidence: 91,
    currentTask: 'Evaluating 18 regional routes for cold-chain transit time'
  },
  {
    id: 'agent-pricing',
    name: 'Pricing Agent',
    role: 'Dynamic Markdown',
    status: 'IDLE',
    lastEvaluation: '1 minute ago',
    confidence: 89,
    currentTask: 'Calculating elasticity curves for yogurt batches'
  },
  {
    id: 'agent-procurement',
    name: 'Procurement Agent',
    role: 'Supplier Reorder',
    status: 'IDLE',
    lastEvaluation: '3 minutes ago',
    confidence: 94,
    currentTask: 'Checking safety stock thresholds for staple grains'
  },
  {
    id: 'agent-risk',
    name: 'Risk Agent',
    role: 'Disruption Guard',
    status: 'ACTIVE',
    lastEvaluation: '10 seconds ago',
    confidence: 97,
    currentTask: 'Evaluating weather and traffic disruption probabilities on NH-44'
  }
];

export const INITIAL_ACTIVITIES: AgentActivity[] = [
  {
    id: 'act-1',
    timestamp: '12:04:39',
    agentId: 'agent-master',
    agentName: 'Decision Orchestrator',
    message: 'Selected redistribution: Bangalore → Vellore (600 units Milk 1L).',
    type: 'action'
  },
  {
    id: 'act-2',
    timestamp: '12:04:37',
    agentId: 'agent-shelflife',
    agentName: 'Shelf-Life Agent',
    message: 'Confirmed 18h remaining shelf life for batch #MILK-4821.',
    type: 'info'
  },
  {
    id: 'act-3',
    timestamp: '12:04:35',
    agentId: 'agent-logistics',
    agentName: 'Logistics Agent',
    message: 'Validated Bangalore → Vellore route (212km, 6.5h transit time).',
    type: 'success'
  },
  {
    id: 'act-4',
    timestamp: '12:04:34',
    agentId: 'agent-demand',
    agentName: 'Demand Forecast Agent',
    message: 'Predicts Vellore milk stockout in 8.2h at current demand (300 units/day).',
    type: 'warning'
  },
  {
    id: 'act-5',
    timestamp: '12:04:32',
    agentId: 'agent-inventory',
    agentName: 'Inventory Analysis Agent',
    message: 'Detected 620 surplus milk units at Bangalore DC.',
    type: 'info'
  }
];

export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'alt-1',
    timestamp: '10 mins ago',
    severity: 'CRITICAL',
    title: 'Imminent Stockout Risk in Vellore Store',
    description: 'Vellore Milk stock is down to 100 units with 300 units/day demand. Stockout predicted in ~8 hours.',
    location: 'Vellore Store',
    sku: 'Fresh Milk 1L',
    acknowledged: false,
    decisionId: 'dec-1'
  },
  {
    id: 'alt-2',
    timestamp: '25 mins ago',
    severity: 'HIGH',
    title: 'Short Shelf Life Alert - Bangalore Depot',
    description: 'Bangalore Yogurt batch #YOG-9921 has 14 hours shelf life remaining with 650 units unsold.',
    location: 'Bangalore Distribution Center',
    sku: 'Greek Yogurt 400g',
    acknowledged: false,
    decisionId: 'dec-2'
  },
  {
    id: 'alt-3',
    timestamp: '1 hour ago',
    severity: 'MEDIUM',
    title: 'Telemetry Delay - Chennai Central Warehouse',
    description: 'Chennai demand data is 7 hours stale. Decision engine currently operating under estimated moving average.',
    location: 'Chennai Central Warehouse',
    acknowledged: true
  },
  {
    id: 'alt-4',
    timestamp: '2 hours ago',
    severity: 'INFO',
    title: 'Shipment #SH-4821 Completed',
    description: 'Shipment of 400 units Organic Apples delivered successfully to Hyderabad store network.',
    location: 'Hyderabad Distribution Center',
    acknowledged: true
  }
];

export const INITIAL_IMPACT: ImpactMetrics = {
  foodWastePreventedKg: 12480,
  costSavedINR: 482000,
  stockoutsPrevented: 37,
  revenueRecoveredDiscountsINR: 184000,
  unnecessaryShipmentsAvoided: 127,
  co2EmissionsAvoidedKg: 9200,
  aiImpactScore: 94,
  historicalData: [
    { month: 'Mar', wastePreventedKg: 2100, costSavedINR: 85000, stockoutsPrevented: 6 },
    { month: 'Apr', wastePreventedKg: 3400, costSavedINR: 130000, stockoutsPrevented: 9 },
    { month: 'May', wastePreventedKg: 4200, costSavedINR: 165000, stockoutsPrevented: 11 },
    { month: 'Jun', wastePreventedKg: 6800, costSavedINR: 260000, stockoutsPrevented: 18 },
    { month: 'Jul', wastePreventedKg: 9500, costSavedINR: 370000, stockoutsPrevented: 28 },
    { month: 'Aug', wastePreventedKg: 12480, costSavedINR: 482000, stockoutsPrevented: 37 }
  ],
  scoreBreakdown: [
    { category: 'Waste Reduction', score: 96 },
    { category: 'Cost Optimization', score: 92 },
    { category: 'Service Level / Stockout Prevention', score: 95 },
    { category: 'Carbon & Transit Efficiency', score: 91 }
  ]
};

export const INITIAL_SIMULATION_RESULT: SimulationResult = {
  scenarioName: 'Vellore Milk Stockout & Bangalore Expiry Mitigation',
  baseline: {
    expectedWaste: 620,
    stockoutProb: 96,
    totalCost: 31000,
    serviceLevel: 42,
    carbonImpactKg: 180
  },
  aiPlan: {
    expectedWaste: 40,
    stockoutProb: 4,
    totalCost: 4200,
    serviceLevel: 98,
    carbonImpactKg: 65
  },
  alternative: {
    expectedWaste: 420,
    stockoutProb: 10,
    totalCost: 18500,
    serviceLevel: 91,
    carbonImpactKg: 210
  },
  trajectory72h: [
    { hour: 'NOW', current: 100, noAction: 100, aiIntervention: 100 },
    { hour: '+6h', current: 25, noAction: 25, aiIntervention: 25 },
    { hour: '+12h', current: 0, noAction: 0, aiIntervention: 500 },
    { hour: '+24h', current: 0, noAction: 0, aiIntervention: 380 },
    { hour: '+36h', current: 0, noAction: 0, aiIntervention: 260 },
    { hour: '+48h', current: 0, noAction: 0, aiIntervention: 150 },
    { hour: '+72h', current: 0, noAction: 0, aiIntervention: 90 }
  ]
};
