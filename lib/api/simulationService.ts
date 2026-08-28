import { SimulationConfig, SimulationResult } from '../types';
import { INITIAL_SIMULATION_RESULT } from '../mock/initialData';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export async function simulateScenario(config: SimulationConfig): Promise<SimulationResult> {
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${API_BASE_URL}/simulation/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
      signal: controller.signal
    });
    clearTimeout(id);

    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend simulation failed, using client calculations:', err);
  }

  const demandMult = config.currentDemand / 300;
  const transportTime = config.transportTimeHours;

  const baselineWaste = Math.round(500 * demandMult);
  const aiWaste = transportTime > config.shelfLifeHours ? Math.round(450 * demandMult) : Math.round(40 * demandMult);
  const aiStockoutProb = transportTime > config.shelfLifeHours ? 88 : Math.max(2, Math.round(4 * demandMult));

  return {
    scenarioName: `${config.sku} (${config.sourceLocation} → ${config.destinationLocation})`,
    baseline: {
      expectedWaste: baselineWaste,
      stockoutProb: Math.min(99, Math.round(92 * demandMult)),
      totalCost: baselineWaste * 50,
      serviceLevel: Math.max(20, Math.round(45 / demandMult)),
      carbonImpactKg: 180
    },
    aiPlan: {
      expectedWaste: aiWaste,
      stockoutProb: aiStockoutProb,
      totalCost: aiWaste * 50 + 4200,
      serviceLevel: aiStockoutProb < 20 ? 98 : 55,
      carbonImpactKg: 65
    },
    alternative: {
      expectedWaste: Math.round(baselineWaste * 0.6),
      stockoutProb: 15,
      totalCost: Math.round(baselineWaste * 30 + 12000),
      serviceLevel: 88,
      carbonImpactKg: 210
    },
    trajectory72h: [
      { hour: 'NOW', current: config.quantity, noAction: config.quantity, aiIntervention: config.quantity },
      { hour: '+6h', current: Math.max(0, Math.round(config.quantity - config.currentDemand * 0.25)), noAction: Math.max(0, Math.round(config.quantity - config.currentDemand * 0.25)), aiIntervention: Math.max(0, Math.round(config.quantity - config.currentDemand * 0.25)) },
      { hour: '+12h', current: 0, noAction: 0, aiIntervention: Math.round(config.quantity * 0.8) },
      { hour: '+24h', current: 0, noAction: 0, aiIntervention: Math.round(config.quantity * 0.6) },
      { hour: '+36h', current: 0, noAction: 0, aiIntervention: Math.round(config.quantity * 0.45) },
      { hour: '+48h', current: 0, noAction: 0, aiIntervention: Math.round(config.quantity * 0.25) },
      { hour: '+72h', current: 0, noAction: 0, aiIntervention: Math.round(config.quantity * 0.1) }
    ]
  };
}

export async function getDefaultSimulation(): Promise<SimulationResult> {
  return INITIAL_SIMULATION_RESULT;
}
