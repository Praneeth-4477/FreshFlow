import { AIRecommendation, ApprovalStatus } from '../types';
import { INITIAL_DECISIONS } from '../mock/initialData';

let decisionsState: AIRecommendation[] = [...INITIAL_DECISIONS];
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export async function getRecommendations(filters?: { action?: string; sortBy?: string }): Promise<AIRecommendation[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.action) params.append('action', filters.action);
    if (filters?.sortBy) params.append('sort_by', filters.sortBy);

    const res = await fetch(`${API_BASE_URL}/decisions?${params.toString()}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        decisionsState = data;
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend decisions unavailable, falling back:', err);
  }

  let result = [...decisionsState];
  if (filters?.action && filters.action !== 'all') {
    result = result.filter(d => d.action.toLowerCase() === filters.action?.toLowerCase());
  }

  if (filters?.sortBy) {
    switch (filters.sortBy) {
      case 'urgency':
        result.sort((a, b) => b.urgencyScore - a.urgencyScore);
        break;
      case 'wastage':
        result.sort((a, b) => b.wastageRisk - a.wastageRisk);
        break;
      case 'stockout':
        result.sort((a, b) => b.stockoutRisk - a.stockoutRisk);
        break;
      case 'score':
        result.sort((a, b) => b.overallScore - a.overallScore);
        break;
    }
  }

  return result;
}

export async function getRecommendationById(id: string): Promise<AIRecommendation | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/decisions/${id}`, { cache: 'no-store' });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn(`Backend fetch failed for decision ${id}:`, err);
  }
  return decisionsState.find(d => d.id === id) || null;
}

export async function updateDecisionStatus(id: string, status: ApprovalStatus): Promise<AIRecommendation> {
  try {
    const endpoint = status === 'APPROVED' ? 'approve' : 'reject';
    const res = await fetch(`${API_BASE_URL}/approvals/${id}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    if (res.ok) {
      const updatedList = await getRecommendations();
      const updated = updatedList.find(d => d.id === id);
      if (updated) return updated;
    }
  } catch (err) {
    console.warn(`Backend approval failed for decision ${id}:`, err);
  }

  const idx = decisionsState.findIndex(d => d.id === id);
  if (idx === -1) throw new Error(`Decision ${id} not found`);

  decisionsState[idx] = {
    ...decisionsState[idx],
    approvalStatus: status
  };
  return decisionsState[idx];
}

export function updateMockDecisionsState(updater: (prev: AIRecommendation[]) => AIRecommendation[]) {
  decisionsState = updater(decisionsState);
}
