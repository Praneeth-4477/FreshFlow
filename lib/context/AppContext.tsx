'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ChaosDisruptionType, AIRecommendation } from '../types';
import { updateMockDecisionsState } from '../api/decisionService';
import { pushMockAlert } from '../api/alertService';
import { pushMockActivity } from '../api/agentService';
import { eventBus } from '../api/eventBus';

interface AppContextType {
  chaosModalOpen: boolean;
  setChaosModalOpen: (open: boolean) => void;
  activeDisruption: ChaosDisruptionType | null;
  triggerChaosDisruption: (disruption: ChaosDisruptionType) => void;
  clearChaosDisruption: () => void;
  
  dataUncertaintyActive: boolean;
  toggleDataUncertainty: () => void;

  demoModeActive: boolean;
  demoStep: number;
  startDemo: () => void;
  nextDemoStep: () => void;
  prevDemoStep: () => void;
  exitDemo: () => void;

  batchPassportId: string | null;
  openBatchPassport: (batchId: string) => void;
  closeBatchPassport: () => void;

  decisionDrawerId: string | null;
  openDecisionDrawer: (decisionId: string) => void;
  closeDecisionDrawer: () => void;

  approvalModalDecision: AIRecommendation | null;
  openApprovalModal: (decision: AIRecommendation) => void;
  closeApprovalModal: () => void;

  systemStatusMessage: string;
  refreshTrigger: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [chaosModalOpen, setChaosModalOpen] = useState(false);
  const [activeDisruption, setActiveDisruption] = useState<ChaosDisruptionType | null>(null);
  const [dataUncertaintyActive, setDataUncertaintyActive] = useState(true);

  const [demoModeActive, setDemoModeActive] = useState(false);
  const [demoStep, setDemoStep] = useState(0);

  const [batchPassportId, setBatchPassportId] = useState<string | null>(null);
  const [decisionDrawerId, setDecisionDrawerId] = useState<string | null>(null);
  const [approvalModalDecision, setApprovalModalDecision] = useState<AIRecommendation | null>(null);

  const [systemStatusMessage, setSystemStatusMessage] = useState('● AI Agent Active - Continuously monitoring');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Connect Realtime SSE Stream from FastAPI Backend
  useEffect(() => {
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource(`${API_BASE_URL}/events/stream`);
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          eventBus.emit(payload.type, payload.data);
          setRefreshTrigger(prev => prev + 1);
        } catch (e) {
          // Silent JSON parse fallback
        }
      };
      eventSource.onerror = () => {
        if (eventSource) eventSource.close();
      };
    } catch (err) {
      // SSE not supported or offline
    }
    return () => {
      if (eventSource) eventSource.close();
    };
  }, []);

  // Chaos Disruption Logic
  const triggerChaosDisruption = async (disruption: ChaosDisruptionType) => {
    setActiveDisruption(disruption);
    setChaosModalOpen(false);

    let alertTitle = '';
    let alertDesc = '';
    let replanMessage = '';

    switch (disruption) {
      case 'TRUCK_BREAKDOWN':
        alertTitle = 'CRITICAL: Cold-Chain Truck Breakdown on NH-44';
        alertDesc = 'Bangalore → Vellore transit truck suffered engine failure. Remaining shelf life (18h) compromised.';
        replanMessage = 'Original plan (Bangalore → Vellore) invalidated. AI Replanning... New route selected: Hyderabad → Vellore (300 units Milk via Express Transit, 5.2h).';
        
        updateMockDecisionsState(prev => prev.map(d => {
          if (d.id === 'dec-1') {
            return {
              ...d,
              status: 'CRITICAL',
              overallScore: 95,
              sourceLocation: 'Hyderabad Distribution Center',
              destinationLocation: 'Vellore Store',
              quantity: 300,
              reason: 'REPLANNED AFTER TRUCK BREAKDOWN: Route updated to Hyderabad Express Transit (5.2h duration).',
              humanReadableWhy: '⚠ Previous plan (Bangalore → Vellore) invalidated due to truck breakdown on NH-44. Decision Orchestrator dynamically rerouted 300 units from Hyderabad DC with 5.2h transit buffer.',
              transportConstraints: {
                route: 'Hyderabad DC → Vellore Store',
                durationHours: 5.2,
                feasible: true
              }
            };
          }
          return d;
        }));
        break;

      case 'DEMAND_SPIKE':
        alertTitle = 'HIGH: Festival Demand Spike (+60%) Detected in Vellore & Chennai';
        alertDesc = 'Real-time POS telemetry shows unexpected +60% milk and bread buying velocity.';
        replanMessage = 'AI adjusting safety stock thresholds and accelerating store dispatches.';
        break;

      case 'COLD_STORAGE_FAILURE':
        alertTitle = 'CRITICAL: Cold-Storage Compressor Warning in Bangalore Depot';
        alertDesc = 'Temperature rose to 8.4°C in Zone 3 (Yogurt & Dairy). Shelf life decaying 2.5x faster.';
        replanMessage = 'AI triggering immediate 40% markdown discount on 650 yogurt units to flush inventory.';
        break;

      case 'MISSING_DATA':
        setDataUncertaintyActive(true);
        alertTitle = 'WARNING: Data Telemetry Interrupted for Chennai Node';
        alertDesc = 'Demand stream offline for 7 hours. AI switching to 7-day weighted moving average model (Confidence: 74%).';
        replanMessage = 'Decision engine running under bounded uncertainty model.';
        break;

      default:
        alertTitle = `CHAOS DISRUPTION INJECTED: ${disruption}`;
        alertDesc = 'AI supply chain orchestrator re-evaluating global inventory nodes.';
        replanMessage = 'AI system recalculated baseline trajectory.';
        break;
    }

    pushMockAlert({
      severity: 'CRITICAL',
      title: alertTitle,
      description: alertDesc,
      location: 'Regional Supply Network'
    });

    pushMockActivity({
      agentId: 'agent-risk',
      agentName: 'Risk Agent',
      message: `DISRUPTION DETECTED: ${disruption}. Invalidated previous execution plan.`,
      type: 'warning'
    });

    pushMockActivity({
      agentId: 'agent-master',
      agentName: 'Decision Orchestrator',
      message: replanMessage,
      type: 'action'
    });

    setSystemStatusMessage(`⚠ CHAOS MODE ACTIVE: ${disruption} - AI Replanned`);

    // Post to FastAPI backend Chaos Disruption Endpoint
    try {
      await fetch(`${API_BASE_URL}/chaos/inject?type=${disruption}`, { method: 'POST' });
    } catch (err) {
      console.warn('Backend chaos endpoint error:', err);
    }

    setRefreshTrigger(prev => prev + 1);
    eventBus.emit('CHAOS_TRIGGERED', { disruption, alertTitle, replanMessage });
  };

  const clearChaosDisruption = () => {
    setActiveDisruption(null);
    setSystemStatusMessage('● AI Agent Active - Continuously monitoring');
    setRefreshTrigger(prev => prev + 1);
  };

  const toggleDataUncertainty = () => {
    setDataUncertaintyActive(prev => !prev);
    eventBus.emit('DATA_QUALITY_CHANGED', { stale: !dataUncertaintyActive });
  };

  const startDemo = async () => {
    setDemoModeActive(true);
    setDemoStep(1);
    try {
      await fetch(`${API_BASE_URL}/demo/start`, { method: 'POST' });
    } catch (err) {}
  };

  const nextDemoStep = async () => {
    const nextStep = demoStep < 12 ? demoStep + 1 : 12;
    setDemoStep(nextStep);
    try {
      await fetch(`${API_BASE_URL}/demo/step?step=${nextStep}`, { method: 'POST' });
    } catch (err) {}
  };

  const prevDemoStep = async () => {
    const prevStep = demoStep > 1 ? demoStep - 1 : 1;
    setDemoStep(prevStep);
    try {
      await fetch(`${API_BASE_URL}/demo/step?step=${prevStep}`, { method: 'POST' });
    } catch (err) {}
  };

  const exitDemo = async () => {
    setDemoModeActive(false);
    setDemoStep(0);
    try {
      await fetch(`${API_BASE_URL}/demo/reset`, { method: 'POST' });
    } catch (err) {}
  };

  const openBatchPassport = (batchId: string) => setBatchPassportId(batchId);
  const closeBatchPassport = () => setBatchPassportId(null);

  const openDecisionDrawer = (decisionId: string) => setDecisionDrawerId(decisionId);
  const closeDecisionDrawer = () => setDecisionDrawerId(null);

  const openApprovalModal = (decision: AIRecommendation) => setApprovalModalDecision(decision);
  const closeApprovalModal = () => setApprovalModalDecision(null);

  return (
    <AppContext.Provider
      value={{
        chaosModalOpen,
        setChaosModalOpen,
        activeDisruption,
        triggerChaosDisruption,
        clearChaosDisruption,
        dataUncertaintyActive,
        toggleDataUncertainty,
        demoModeActive,
        demoStep,
        startDemo,
        nextDemoStep,
        prevDemoStep,
        exitDemo,
        batchPassportId,
        openBatchPassport,
        closeBatchPassport,
        decisionDrawerId,
        openDecisionDrawer,
        closeDecisionDrawer,
        approvalModalDecision,
        openApprovalModal,
        closeApprovalModal,
        systemStatusMessage,
        refreshTrigger
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
