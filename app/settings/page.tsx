'use client';

import React, { useState } from 'react';
import { Settings, Database, Sliders, CheckCircle2, Server } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';

export default function SettingsPage() {
  const { dataUncertaintyActive, toggleDataUncertainty } = useApp();
  const [apiUrl, setApiUrl] = useState(process.env.NEXT_PUBLIC_API_URL || 'https://api.freshflow.ai/v1');
  const [autoExecLimit, setAutoExecLimit] = useState(25000);
  const [stockoutThreshold, setStockoutThreshold] = useState(85);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-300 p-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-500" />
            Configuration & Settings
          </h1>
          <p className="text-[13px] text-slate-500 mt-1">
            Configure backend API connections, AI safety thresholds & simulation telemetry controls.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-orange-500 hover:bg-orange-600 text-white font-semibold text-[13px] shadow-sm transition-colors"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{saved ? 'Settings Saved!' : 'Save Configuration'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-[13px]">
        
        {/* BACKEND API INTEGRATION CARD */}
        <div className="surface-card p-6 rounded-xl border border-slate-200 space-y-4 shadow-sm">
          <h3 className="text-[13px] font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
            <Server className="w-4 h-4 text-slate-500" />
            Backend Service Connection
          </h3>

          <div className="space-y-1.5">
            <label className="text-slate-500 font-medium text-[12px] uppercase tracking-wider">NEXT_PUBLIC_API_URL</label>
            <input
              type="text"
              value={apiUrl}
              onChange={e => setApiUrl(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-md p-2.5 text-slate-900 focus:outline-none focus:border-orange-500 shadow-sm transition-colors"
            />
            <span className="text-[11px] text-slate-500 block font-medium">
              Currently operating in isolated Mock Service Mode (`lib/api/`). Set URL to connect to REST/WebSocket backend.
            </span>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2.5 shadow-sm">
            <div className="flex justify-between font-medium">
              <span className="text-slate-600">Mock API Layer Status:</span>
              <span className="text-emerald-700 font-bold">ONLINE (100% Mocked)</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-slate-600">WebSocket Readiness:</span>
              <span className="text-emerald-700 font-bold">EventBus Abstraction Active</span>
            </div>
          </div>
        </div>

        {/* DATA QUALITY & TELEMETRY UNCERTAINTY */}
        <div className="surface-card p-6 rounded-xl border border-slate-200 space-y-4 shadow-sm">
          <h3 className="text-[13px] font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
            <Database className="w-4 h-4 text-orange-500" />
            Data Quality Harness
          </h3>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[14px] font-bold text-slate-900">Inject Data Uncertainty</div>
                <div className="text-[12px] text-slate-600 mt-0.5">
                  Simulate stale demand telemetry (7h delay) for Chennai depot.
                </div>
              </div>

              <button
                onClick={toggleDataUncertainty}
                className={`px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider transition-colors shadow-sm ${
                  dataUncertaintyActive
                    ? 'bg-orange-100 text-orange-800 border border-orange-200'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {dataUncertaintyActive ? 'Uncertainty Active' : 'Inject Issue'}
              </button>
            </div>

            {dataUncertaintyActive && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-800 text-[12px] font-medium leading-relaxed">
                <strong className="text-amber-900 uppercase">⚠ Data Uncertainty Mode:</strong> Decision engine automatically applies 7-day moving average fallback model for stale nodes.
              </div>
            )}
          </div>
        </div>

        {/* AI SAFETY & RISK TOLERANCE THRESHOLDS */}
        <div className="surface-card p-6 rounded-xl border border-slate-200 space-y-4 lg:col-span-2 shadow-sm">
          <h3 className="text-[13px] font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 pb-2">
            <Sliders className="w-4 h-4 text-slate-500" />
            Enterprise Governance & Safety Thresholds
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2.5 bg-slate-50 p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex justify-between font-medium">
                <span className="text-slate-700">Auto-Execution Limit:</span>
                <span className="text-slate-900 font-bold text-[14px]">₹{autoExecLimit.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={5000}
                max={100000}
                step={5000}
                value={autoExecLimit}
                onChange={e => setAutoExecLimit(Number(e.target.value))}
                className="w-full accent-orange-500 cursor-pointer"
              />
              <span className="text-[11px] text-slate-600 block mt-2 font-medium">
                Actions exceeding ₹{autoExecLimit.toLocaleString()} require explicit Human-in-the-Loop commander sign-off.
              </span>
            </div>

            <div className="space-y-2.5 bg-slate-50 p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex justify-between font-medium">
                <span className="text-slate-700">Stockout Risk Urgency Threshold:</span>
                <span className="text-rose-600 font-bold text-[14px]">{stockoutThreshold}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={95}
                step={5}
                value={stockoutThreshold}
                onChange={e => setStockoutThreshold(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
              <span className="text-[11px] text-slate-600 block mt-2 font-medium">
                Triggers critical SMS/Email escalation alerts when stockout probability exceeds {stockoutThreshold}%.
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
