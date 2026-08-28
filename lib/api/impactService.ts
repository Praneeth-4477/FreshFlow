import { ImpactMetrics } from '../types';
import { INITIAL_IMPACT } from '../mock/initialData';

let impactState: ImpactMetrics = { ...INITIAL_IMPACT };
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export async function getImpactMetrics(): Promise<ImpactMetrics> {
  try {
    const res = await fetch(`${API_BASE_URL}/impact`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      impactState = data;
      return data;
    }
  } catch (err) {
    console.warn('Backend impact metrics unavailable:', err);
  }
  return { ...impactState };
}

export function updateMockImpactState(updater: (prev: ImpactMetrics) => ImpactMetrics) {
  impactState = updater(impactState);
}
