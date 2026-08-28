'use client';

import React, { useEffect, useState } from 'react';
import { Bell, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { AlertItem, AlertSeverity } from '@/lib/types';
import { getAlerts, acknowledgeAlert } from '@/lib/api/alertService';

export default function AlertsPage() {
  const { refreshTrigger, openDecisionDrawer } = useApp();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAlerts()
      .then(data => setAlerts(data))
      .finally(() => setLoading(false));
  }, [refreshTrigger]);

  const handleAck = async (id: string) => {
    await acknowledgeAlert(id);
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
  };

  const filteredAlerts = filterSeverity === 'all'
    ? alerts
    : alerts.filter(a => a.severity.toLowerCase() === filterSeverity.toLowerCase());

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-300 p-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="w-5 h-5 text-slate-500" />
            Operational Alerts
          </h1>
          <p className="text-[13px] text-slate-500 mt-1">
            Real-time supply chain exception queue, inventory decay warnings & logistics disruptions.
          </p>
        </div>

        <div className="surface-card rounded-md px-4 py-2 text-center shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">Unacknowledged Alerts</div>
          <div className="text-rose-600 font-bold text-sm mt-0.5">
            {alerts.filter(a => !a.acknowledged).length} Pending
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 text-[12px] pb-1">
        {['all', 'CRITICAL', 'HIGH', 'MEDIUM', 'INFO'].map(sev => (
          <button
            key={sev}
            onClick={() => setFilterSeverity(sev)}
            className={`px-3.5 py-1.5 rounded-md font-bold transition-all uppercase tracking-wider ${
              filterSeverity === sev
                ? 'bg-orange-100 text-orange-800'
                : 'bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {sev}
          </button>
        ))}
      </div>

      {/* Alert Cards Queue */}
      <div className="space-y-3">
        {filteredAlerts.map(alt => {
          const isCritical = alt.severity === 'CRITICAL';
          const isHigh = alt.severity === 'HIGH';

          return (
            <div
              key={alt.id}
              className={`p-5 rounded-xl border transition-all flex flex-col md:flex-row md:items-start justify-between gap-4 shadow-sm ${
                alt.acknowledged
                  ? 'bg-slate-50 border-slate-200 opacity-60'
                  : isCritical
                  ? 'bg-rose-50 border-rose-200 shadow-rose-100/50'
                  : isHigh
                  ? 'bg-amber-50 border-amber-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-lg shrink-0 ${
                  isCritical ? 'bg-rose-100 text-rose-600' : isHigh ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                      isCritical ? 'bg-rose-500 text-white' : isHigh ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {alt.severity}
                    </span>
                    <h3 className="text-[15px] font-bold text-slate-900">{alt.title}</h3>
                    <span className="text-[11px] font-medium text-slate-500 ml-1">• {alt.timestamp}</span>
                  </div>
                  <p className="text-[13px] text-slate-700 leading-relaxed font-medium">
                    {alt.description}
                  </p>
                  <div className="text-[11px] font-medium text-slate-500 mt-2">
                    Location: <strong className="text-slate-900">{alt.location}</strong>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-start md:self-center text-[12px] font-medium mt-2 md:mt-0">
                {alt.decisionId && (
                  <button
                    onClick={() => openDecisionDrawer(alt.decisionId!)}
                    className="px-4 py-2 rounded-md bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 font-semibold shadow-sm transition-colors"
                  >
                    Open Decision Log
                  </button>
                )}

                {!alt.acknowledged ? (
                  <button
                    onClick={() => handleAck(alt.id)}
                    className="px-4 py-2 rounded-md bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm transition-colors"
                  >
                    Acknowledge
                  </button>
                ) : (
                  <span className="text-[12px] text-emerald-600 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-md">
                    <CheckCircle2 className="w-4 h-4" /> Acknowledged
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
