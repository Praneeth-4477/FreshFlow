import { AlertItem } from '../types';
import { INITIAL_ALERTS } from '../mock/initialData';

let alertsState: AlertItem[] = [...INITIAL_ALERTS];
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export async function getAlerts(): Promise<AlertItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/alerts`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        alertsState = data;
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend alerts unavailable:', err);
  }
  return [...alertsState];
}

export async function acknowledgeAlert(id: string): Promise<AlertItem> {
  try {
    const res = await fetch(`${API_BASE_URL}/alerts/${id}/acknowledge`, { method: 'POST' });
    if (res.ok) {
      const idx = alertsState.findIndex(a => a.id === id);
      if (idx !== -1) {
        alertsState[idx] = { ...alertsState[idx], acknowledged: true };
        return alertsState[idx];
      }
    }
  } catch (err) {
    console.warn(`Backend alert acknowledgment failed for ${id}:`, err);
  }

  const idx = alertsState.findIndex(a => a.id === id);
  if (idx === -1) throw new Error(`Alert ${id} not found`);

  alertsState[idx] = { ...alertsState[idx], acknowledged: true };
  return alertsState[idx];
}

export function pushMockAlert(alert: Omit<AlertItem, 'id' | 'timestamp' | 'acknowledged'>) {
  const newAlt: AlertItem = {
    ...alert,
    id: `alt-${Date.now()}`,
    timestamp: 'Just now',
    acknowledged: false
  };
  alertsState = [newAlt, ...alertsState];
  return newAlt;
}

export function updateMockAlertsState(updater: (prev: AlertItem[]) => AlertItem[]) {
  alertsState = updater(alertsState);
}
