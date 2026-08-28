'use client';

import React, { useEffect, useState } from 'react';
import {
  BrainCircuit,
  AlertTriangle,
  FlaskConical,
  Filter,
  ArrowUpDown,
  Zap,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { AIRecommendation } from '@/lib/types';
import { getRecommendations } from '@/lib/api/decisionService';

export default function DecisionsPage() {
  const { openDecisionDrawer, openApprovalModal, openBatchPassport, refreshTrigger } = useApp();
  const [decisions, setDecisions] = useState<AIRecommendation[]>([]);
  const [filterAction, setFilterAction] = useState('all');
  const [sortBy, setSortBy] = useState('urgency');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRecommendations({ action: filterAction, sortBy })
      .then(data => setDecisions(data))
      .finally(() => setLoading(false));
  }, [filterAction, sortBy, refreshTrigger]);

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-300 p-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-slate-500" />
            Decision Engine
          </h1>
          <p className="text-[13px] text-slate-500 mt-1">
            Evaluating perishable inventory conditions, multi-node supply networks & selecting lowest-risk actions.
          </p>
        </div>

        <div className="surface-card rounded-md px-4 py-2 text-center shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">Confidence Average</div>
          <div className="text-emerald-600 font-bold text-sm mt-0.5">93.4% Confidence</div>
        </div>
      </div>

      {/* Filter & Sort Bar */}
      <div className="surface-card p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Action Filters */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          <span className="text-[13px] font-medium text-slate-500 flex items-center gap-1 mr-2">
            <Filter className="w-3.5 h-3.5" /> Action:
          </span>
          {['all', 'redistribute', 'discount', 'prioritize_shipment', 'reorder', 'hold'].map(act => (
            <button
              key={act}
              onClick={() => setFilterAction(act)}
              className={`px-3 py-1.5 rounded-md text-[12px] font-medium capitalize transition-colors ${
                filterAction === act
                  ? 'bg-orange-100 text-orange-700 font-semibold'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {act.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Sort By */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-[13px] font-medium text-slate-500">Sort by:</span>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="bg-white border border-slate-200 text-slate-700 text-[13px] rounded-md px-3 py-1.5 focus:outline-none focus:border-orange-500 shadow-sm"
          >
            <option value="urgency">Urgency Score</option>
            <option value="wastage">Wastage Risk</option>
            <option value="stockout">Stockout Risk</option>
            <option value="score">Overall AI Score</option>
          </select>
        </div>
      </div>

      {/* RANKED ACTION QUEUE */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-[13px] text-slate-500">
            Ranking autonomous decision vectors...
          </div>
        ) : (
          decisions.map((dec, idx) => {
            const isCritical = dec.urgencyScore >= 90;
            const isHigh = dec.urgencyScore >= 80 && dec.urgencyScore < 90;

            return (
              <div
                key={dec.id}
                className={`p-6 rounded-xl border bg-white shadow-sm transition-all space-y-4 relative overflow-hidden ${
                  isCritical ? 'border-orange-300 shadow-orange-100' : isHigh ? 'border-slate-300' : 'border-slate-200'
                }`}
              >
                {/* Header Rank Badge & Title */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                      isCritical
                        ? 'bg-rose-100 text-rose-700'
                        : isHigh
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      #{idx + 1} {isCritical ? 'CRITICAL' : isHigh ? 'HIGH' : 'MEDIUM'}
                    </span>
                    <div>
                      <h3 className="text-[15px] font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        {dec.sku} @ {dec.destinationLocation}
                      </h3>
                      <p className="text-[12px] text-slate-500 mt-0.5">
                        Evaluated {dec.timestamp} • Batch #{dec.batchId}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[12px] font-medium">
                    <span className="text-slate-500">AI Confidence:</span>
                    <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                      {dec.confidence}%
                    </span>
                  </div>
                </div>

                {/* Primary Data Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 text-center text-[12px]">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <div className="text-[11px] text-slate-500 font-medium">Current Stock</div>
                    <div className="font-bold text-slate-900 mt-0.5">100 units</div>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <div className="text-[11px] text-slate-500 font-medium">Demand/Day</div>
                    <div className="font-bold text-slate-900 mt-0.5">300/day</div>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <div className="text-[11px] text-slate-500 font-medium">Days of Supply</div>
                    <div className="font-bold text-rose-600 mt-0.5">0.33 days</div>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <div className="text-[11px] text-slate-500 font-medium">Shelf Life</div>
                    <div className="font-bold text-amber-600 mt-0.5">18 hours</div>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <div className="text-[11px] text-slate-500 font-medium">Wastage Risk</div>
                    <div className="font-bold text-rose-600 mt-0.5">{dec.wastageRisk}%</div>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <div className="text-[11px] text-slate-500 font-medium">Stockout Risk</div>
                    <div className="font-bold text-rose-600 mt-0.5">{dec.stockoutRisk}%</div>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 col-span-2 md:col-span-1">
                    <div className="text-[11px] text-slate-500 font-medium">Transport</div>
                    <div className="font-bold text-emerald-600 mt-0.5">6.5h Transit</div>
                  </div>
                </div>

                {/* Recommended Action & Why */}
                <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-orange-700 font-bold flex items-center gap-1.5 uppercase tracking-wide">
                      <Zap className="w-4 h-4 fill-orange-500" />
                      Action: {dec.action} {dec.quantity} UNITS
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      Overall Score: <strong className="text-orange-600">{dec.overallScore}/100</strong>
                    </span>
                  </div>

                  <p className="text-[13px] text-slate-700 leading-relaxed">
                    "{dec.humanReadableWhy}"
                  </p>
                </div>

                {/* Contributing Factor Progress Bars */}
                {dec.factors && dec.factors.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Contributing Factors</span>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-[11px]">
                      {dec.factors.map((f, i) => (
                        <div key={i} className="bg-white p-2 rounded-md border border-slate-200 space-y-1.5">
                          <div className="flex justify-between font-medium text-slate-600">
                            <span>{f.name}</span>
                            <span className="text-orange-600 font-bold">{f.score}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-orange-500" style={{ width: `${f.score}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  <button
                    onClick={() => openBatchPassport(dec.batchId)}
                    className="text-[12px] font-medium text-slate-500 hover:text-slate-800 underline transition-colors"
                  >
                    Inspect Batch #{dec.batchId} Passport
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openApprovalModal(dec)}
                      className="px-4 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white font-semibold text-[13px] shadow-sm transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => window.location.href = `/simulator?sku=${encodeURIComponent(dec.sku)}`}
                      className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[13px] font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      Simulate
                    </button>
                    <button
                      onClick={() => openDecisionDrawer(dec.id)}
                      className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[13px] font-medium transition-colors"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
