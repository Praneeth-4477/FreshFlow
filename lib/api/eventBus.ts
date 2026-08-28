type EventCallback = (data: any) => void;

export type EventType =
  | 'INVENTORY_UPDATED'
  | 'DEMAND_UPDATED'
  | 'ALERT_CREATED'
  | 'DECISION_CREATED'
  | 'SHIPMENT_UPDATED'
  | 'AGENT_STATUS_CHANGED'
  | 'SCENARIO_COMPLETED'
  | 'CHAOS_TRIGGERED'
  | 'DATA_QUALITY_CHANGED';

class MockEventBus {
  private listeners: Map<EventType, Set<EventCallback>> = new Map();

  /**
   * Subscribe to real-time supply chain events
   * 
   * BACKEND INTEGRATION:
   * Replace with WebSocket message listener:
   * socket.addEventListener('message', (event) => { const msg = JSON.parse(event.data); callback(msg); });
   */
  public subscribe(eventType: EventType, callback: EventCallback): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);

    // Return unsubscribe cleanup function
    return () => {
      this.listeners.get(eventType)?.delete(callback);
    };
  }

  /**
   * Emit an event locally (used by Chaos Mode, Demo Mode, or Mock Services)
   */
  public emit(eventType: EventType, payload: any): void {
    const callbacks = this.listeners.get(eventType);
    if (callbacks) {
      callbacks.forEach(cb => cb(payload));
    }
  }
}

export const eventBus = new MockEventBus();
