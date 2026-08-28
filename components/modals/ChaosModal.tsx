'use client';

import React from 'react';
import { Activity, Truck, TrendingUp, Clock, ThermometerSnowflake, Building2, Ban, Database, X, RefreshCw } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { ChaosDisruptionType } from '@/lib/types';

const DISRUPTIONS: { type: ChaosDisruptionType; label: string; icon: any; desc: string; severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' }[] = [
  {
    type: 'TRUCK_BREAKDOWN',
    label: 'Transit Incident',
    icon: Truck,
    desc: 'Cold-chain transit vehicle breakdowns on NH-44 highway.',
    severity: 'CRITICAL'
  },
  {
    type: 'DEMAND_SPIKE',
    label: 'Demand Spike (+60%)',
    icon: TrendingUp,
    desc: 'Sudden local festival surge in regional stores.',
    severity: 'HIGH'
  },
  {
    type: 'SUPPLIER_DELAY',
    label: 'Supplier Delay (+12h)',
    icon: Clock,
    desc: 'Dairy farm processing pipeline delayed by 12 hours.',
    severity: 'HIGH'
  },
  {
    type: 'COLD_STORAGE_FAILURE',
    label: 'Cold Storage Failure',
    icon: ThermometerSnowflake,
    desc: 'Warehouse Zone 3 temperature rise above 8°C.',
    severity: 'CRITICAL'
  },
  {
    type: 'WAREHOUSE_CLOSURE',
    label: 'Warehouse Closure',
    icon: Building2,
    desc: 'Chennai Central Depot temporarily closed for inspection.',
    severity: 'CRITICAL'
  },
  {
    type: 'ROUTE_BLOCKED',
    label: 'Route Blocked',
    icon: Ban,
    desc: 'Landslide / severe rain blocking Bangalore-Vellore highway.',
    severity: 'HIGH'
  },
  {
    type: 'MISSING_DATA',
    label: 'Missing Demand Data',
    icon: Database,
    desc: 'Telemetry loss for Vellore node. Forces bounded uncertainty model.',
    severity: 'MEDIUM'
  }
];

export const ChaosModal: React.FC = () => {
  const { chaosModalOpen, setChaosModalOpen, activeDisruption, triggerChaosDisruption, clearChaosDisruption } = useApp();

  if (!chaosModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-500">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-slate-900 flex items-center gap-2">
                Stress Test Engine
              </h2>
              <p className="text-[13px] text-slate-500 mt-0.5">
                Inject supply-chain disruptions to test real-time AI re-evaluation & dynamic replanning.
              </p>
            </div>
          </div>

          <button
            onClick={() => setChaosModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Disruption Banner */}
        {activeDisruption && (
          <div className="mb-5 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-rose-500" />
              <div>
                <div className="text-[13px] font-bold text-rose-700">ACTIVE DISRUPTION: {activeDisruption}</div>
                <div className="text-[12px] text-rose-600/80">AI system actively rerouting supply vectors.</div>
              </div>
            </div>
            <button
              onClick={clearChaosDisruption}
              className="flex items-center gap-1.5 text-[12px] font-semibold px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset System
            </button>
          </div>
        )}

        {/* Disruption Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          {DISRUPTIONS.map(d => {
            const Icon = d.icon;
            const isSelected = activeDisruption === d.type;

            return (
              <button
                key={d.type}
                onClick={() => triggerChaosDisruption(d.type)}
                className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 shadow-sm ${
                  isSelected
                    ? 'bg-orange-50 border-orange-200 text-orange-900'
                    : 'bg-white border-slate-200 hover:border-orange-300 hover:bg-orange-50/50 text-slate-700'
                }`}
              >
                <div className={`p-2 rounded-lg ${
                  d.severity === 'CRITICAL' ? 'bg-rose-100 text-rose-600' : 'bg-orange-100 text-orange-600'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-slate-900 flex items-center gap-2">
                    {d.label}
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                      d.severity === 'CRITICAL' ? 'bg-rose-100 text-rose-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {d.severity}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 leading-snug">
                    {d.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            onClick={() => setChaosModalOpen(false)}
            className="px-4 py-2 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium text-[13px] transition-colors"
          >
            Close Panel
          </button>
        </div>
      </div>
    </div>
  );
};
