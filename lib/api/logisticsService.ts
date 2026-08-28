import { TransportRoute } from '../types';
import { INITIAL_ROUTES } from '../mock/initialData';

let routesState: TransportRoute[] = [...INITIAL_ROUTES];
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export async function getRoutes(): Promise<TransportRoute[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/logistics/routes`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        routesState = data;
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend logistics routes unavailable:', err);
  }
  return [...routesState];
}

export async function evaluateRoute(source: string, destination: string, shelfLifeHours: number): Promise<TransportRoute> {
  try {
    const params = new URLSearchParams({ source, destination, shelf_life_hours: shelfLifeHours.toString() });
    const res = await fetch(`${API_BASE_URL}/logistics/routes/evaluate?${params.toString()}`, {
      method: 'POST'
    });

    if (res.ok) {
      const evalData = await res.json();
      const existing = routesState.find(r => r.source === source && r.destination === destination);

      return {
        id: existing?.id || `rt-custom-${Date.now()}`,
        source,
        destination,
        distanceKm: existing?.distanceKm || 212,
        transportHours: existing?.transportHours || 6.5,
        quantity: 600,
        estimatedCost: existing?.estimatedCost || 4200,
        remainingShelfLifeHours: shelfLifeHours,
        status: evalData.status as any,
        rejectionReason: evalData.rejection_reason || undefined
      };
    }
  } catch (err) {
    console.warn('Backend route evaluation failed:', err);
  }

  const existing = routesState.find(r => r.source === source && r.destination === destination);
  if (existing) {
    const isFeasible = existing.transportHours < shelfLifeHours;
    return {
      ...existing,
      remainingShelfLifeHours: shelfLifeHours,
      status: isFeasible ? (shelfLifeHours - existing.transportHours > 6 ? 'VIABLE' : 'RISKY') : 'INFEASIBLE',
      rejectionReason: !isFeasible
        ? `ROUTE REJECTED: Transport duration (${existing.transportHours}h) >= remaining shelf life (${shelfLifeHours}h). Food will spoil before arrival.`
        : undefined
    };
  }

  const estHours = 8.5;
  const isFeasible = estHours < shelfLifeHours;
  return {
    id: `rt-custom-${Date.now()}`,
    source,
    destination,
    distanceKm: 320,
    transportHours: estHours,
    quantity: 500,
    estimatedCost: 6500,
    remainingShelfLifeHours: shelfLifeHours,
    status: isFeasible ? 'VIABLE' : 'INFEASIBLE',
    rejectionReason: !isFeasible
      ? `ROUTE REJECTED: Transport duration (${estHours}h) >= remaining shelf life (${shelfLifeHours}h). Food will spoil before arrival.`
      : undefined
  };
}

export function updateMockRoutesState(updater: (prev: TransportRoute[]) => TransportRoute[]) {
  routesState = updater(routesState);
}
