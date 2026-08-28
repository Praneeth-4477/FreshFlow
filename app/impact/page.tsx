'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, TrendingUp, Leaf } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useApp } from '@/lib/context/AppContext';
import { ImpactMetrics } from '@/lib/types';
import { getImpactMetrics } from '@/lib/api/impactService';

export default function ImpactPage() {
  const { refreshTrigger } = useApp();
  const [metrics, setMetrics] = useState<ImpactMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getImpactMetrics()
      .then(data => setMetrics(data))
      .finally(() => setLoading(false));
  }, [refreshTrigger]);

  if (!metrics) return null;

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-300 p-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-slate-500" />
            Impact & Sustainability
          </h1>
          <p className="text-[13px] text-slate-500 mt-1">
            Quantifiable supply chain waste reduction, financial savings & CO₂ emission mitigation metrics.
          </p>
        </div>

        {/* Global Impact Score Badge */}
        <div className="surface-card border border-emerald-200 rounded-md px-4 py-2 text-center flex items-center gap-3 shadow-sm bg-emerald-50">
          <div className="w-10 h-10 rounded-md bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-lg">
            {metrics.aiImpactScore}
          </div>
          <div className="text-left">
            <div className="text-[11px] text-emerald-700 font-medium uppercase tracking-wider">AI Impact Score</div>
            <div className="text-emerald-800 font-bold text-sm mt-0.5">Grade A+ Optimal</div>
          </div>
        </div>
      </div>

      {/* CUMULATIVE KPI CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Food Saved</div>
          <div className="text-[20px] font-bold text-emerald-700 mt-1">
            {metrics.foodWastePreventedKg.toLocaleString()} <span className="text-[12px] font-medium text-slate-500">kg</span>
          </div>
          <div className="text-[11px] font-semibold text-emerald-600 mt-1.5 bg-emerald-50 inline-block px-1.5 py-0.5 rounded">+24% vs last month</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Cost Saved</div>
          <div className="text-[20px] font-bold text-emerald-700 mt-1">
            ₹{(metrics.costSavedINR / 100000).toFixed(2)}L
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-1.5">Direct waste avoidance</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Stockouts Avoided</div>
          <div className="text-[20px] font-bold text-orange-600 mt-1">
            {metrics.stockoutsPrevented} <span className="text-[12px] font-medium text-slate-500">events</span>
          </div>
          <div className="text-[11px] text-orange-600 font-semibold mt-1.5 bg-orange-50 inline-block px-1.5 py-0.5 rounded">99.2% service level</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Markdown Revenue</div>
          <div className="text-[20px] font-bold text-emerald-700 mt-1">
            ₹{(metrics.revenueRecoveredDiscountsINR / 100000).toFixed(2)}L
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-1.5">Recovered value</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Shipments Saved</div>
          <div className="text-[20px] font-bold text-slate-900 mt-1">
            {metrics.unnecessaryShipmentsAvoided} <span className="text-[12px] font-medium text-slate-500">trips</span>
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-1.5">Empty runs eliminated</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">CO₂ Mitigated</div>
          <div className="text-[20px] font-bold text-emerald-700 mt-1 flex items-center gap-1">
            <Leaf className="w-4 h-4 text-emerald-500" />
            {metrics.co2EmissionsAvoidedKg.toLocaleString()} <span className="text-[12px] font-medium text-slate-500">kg</span>
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1.5 bg-emerald-50 inline-block px-1.5 py-0.5 rounded">ESG standard aligned</div>
        </div>

      </div>

      {/* HISTORICAL PERFORMANCE CHART */}
      <div className="surface-card p-6 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-[13px] font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            6-Month Cumulative Food Waste Prevention Trajectory (kg)
          </h3>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md uppercase tracking-wider">
            +494% 6-MO GROWTH
          </span>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={metrics.historicalData}>
              <defs>
                <linearGradient id="colorWaste" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Area type="monotone" dataKey="wastePreventedKg" name="Food Saved (kg)" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorWaste)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SCORE BREAKDOWN CATEGORIES */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.scoreBreakdown.map((item, idx) => (
          <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 space-y-2 shadow-sm">
            <div className="flex justify-between text-[12px] font-bold text-slate-700">
              <span>{item.category}</span>
              <span className="text-emerald-600">{item.score}/100</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${item.score}%` }}></div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
