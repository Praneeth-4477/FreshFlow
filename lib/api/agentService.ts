import { AgentStatus, AgentActivity } from '../types';
import { INITIAL_AGENTS, INITIAL_ACTIVITIES } from '../mock/initialData';

let agentsState: AgentStatus[] = [...INITIAL_AGENTS];
let activitiesState: AgentActivity[] = [...INITIAL_ACTIVITIES];

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export async function getAgents(): Promise<AgentStatus[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/agents`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        agentsState = data;
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend agents unavailable:', err);
  }
  return [...agentsState];
}

export async function getAgentActivities(): Promise<AgentActivity[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/agents/activity`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        activitiesState = data;
        return data;
      }
    }
  } catch (err) {
    console.warn('Backend agent activity unavailable:', err);
  }
  return [...activitiesState];
}

export function pushMockActivity(activity: Omit<AgentActivity, 'id' | 'timestamp'>) {
  const newAct: AgentActivity = {
    ...activity,
    id: `act-${Date.now()}`,
    timestamp: new Date().toLocaleTimeString('en-US', { hour12: false })
  };
  activitiesState = [newAct, ...activitiesState.slice(0, 49)];
  return newAct;
}

export function updateMockAgentsState(updater: (prev: AgentStatus[]) => AgentStatus[]) {
  agentsState = updater(agentsState);
}
