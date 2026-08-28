'use client';

import React, { useEffect, useState } from 'react';
import { X, BrainCircuit, AlertTriangle, CheckCircle2, FlaskConical, ShieldAlert, Truck, Info } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { AIRecommendation } from '@/lib/types';
import { getRecommendationById } from '@/lib/api/decisionService';

export const DecisionDrawer: React.FC = () => {
  const { decisionDrawerId, closeDecisionDrawer, openApprovalModal, openBatchPassport } = useApp();
  const [decision, setDecision] = useState<AIRecommendation | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (decisionDrawerId) {
      setLoading(true);
      getRecommendationById(decisionDrawerId)
        .then(data => setDecision(data))
        .finally(() => setLoading(false));
    }
  }, [decisionDrawerId]);

  if (!decisionDrawerId) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm flex justify-end">
      <div className="bg-white border-l border-slate-200 w-full max-w-2xl h-full p-6 shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-200">
        
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-bold text-slate-900 uppercase tracking-wide">
                  Decision Engine Analysis
                </h2>
                <span className="text-[10px] font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded border border-orange-200 tracking-wider">
                  {decision?.overallScore || 91}/100 SCORE
                </span>
              </div>
              <p className="text-[13px] text-slate-500 mt-0.5 font-medium">
                {decision?.sku} @ {decision?.destinationLocation}
              </p>
            </div>
          </div>

          <button
            onClick={closeDecisionDrawer}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-[13px] text-slate-400">
            Synthesizing AI reasoning model...
          </div>
        ) : decision ? (
          <div className="space-y-6 text-[13px]">

            {/* Stale Data Uncertainty Alert */}
            {decision.staleDataIssue && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <div className="text-[12px] font-bold text-amber-700 uppercase tracking-wider">⚠ Data Uncertainty</div>
                  <div className="text-[12px] text-amber-800/80 mt-0.5 leading-snug">
                    Demand telemetry for {decision.destinationLocation} is stale (7h old). Using 7-day moving average model. (Confidence: {decision.confidence}%)
                  </div>
                </div>
              </div>
            )}

            {/* CURRENT STATE SUMMARY */}
            <div>
              <h3 className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mb-3">
                Current Inventory Condition
              </h3>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] text-slate-500 font-medium">Current Inventory</span>
                  <div className="text-[14px] font-bold text-slate-900 mt-0.5">100 units</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] text-slate-500 font-medium">Daily Demand</span>
                  <div className="text-[14px] font-bold text-slate-900 mt-0.5">300 units/day</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] text-slate-500 font-medium">Days of Supply</span>
                  <div className="text-[14px] font-bold text-rose-600 mt-0.5">0.33 days</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] text-slate-500 font-medium">Shelf Life Left</span>
                  <div className="text-[14px] font-bold text-amber-600 mt-0.5">18 hours</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] text-slate-500 font-medium">Wastage Risk</span>
                  <div className="text-[14px] font-bold text-rose-600 mt-0.5">{decision.wastageRisk}%</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-sm">
                  <span className="text-[11px] text-slate-500 font-medium">Stockout Risk</span>
                  <div className="text-[14px] font-bold text-rose-600 mt-0.5">{decision.stockoutRisk}%</div>
                </div>
              </div>
            </div>

            {/* AI REASONING / EXPLANATION */}
            <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100 space-y-2">
              <h3 className="text-[13px] font-bold text-orange-700 uppercase tracking-wider flex items-center gap-1.5">
                <Info className="w-4 h-4 text-orange-500" />
                Why This Recommendation?
              </h3>
              <p className="text-[13px] text-slate-700 leading-relaxed">
                "{decision.humanReadableWhy}"
              </p>
            </div>

            {/* CONTRIBUTING FACTORS PROGRESS BARS */}
            <div className="space-y-3">
              <h3 className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Contributing Decision Factors
              </h3>
              <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                {decision.factors.map((f, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-[12px] font-medium">
                      <span className="text-slate-600">{f.name}</span>
                      <span className="text-orange-600 font-bold">{f.score}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-orange-500 rounded-full"
                        style={{ width: `${f.score}%` }}
                      ></div>
                    </div>
                    <div className="text-[11px] text-slate-500">{f.description}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* OPTION COMPARISON MATRIX */}
            <div className="space-y-3">
              <h3 className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Evaluated Alternative Options
              </h3>
              <div className="space-y-3">
                {decision.alternatives.map(opt => (
                  <div
                    key={opt.id}
                    className={`p-4 rounded-xl border transition-all shadow-sm ${
                      opt.isAiSelected
                        ? 'bg-emerald-50/50 border-emerald-200'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-bold text-[14px] text-slate-900 flex items-center gap-2">
                        {opt.title}
                        {opt.isAiSelected && (
                          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wider">
                            <CheckCircle2 className="w-3 h-3" />
                            AI Selected
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center my-2 text-[12px]">
                      <div className="bg-slate-50 p-2 rounded-md border border-slate-100">
                        <div className="text-slate-500 text-[10px] font-medium uppercase">Expected Waste</div>
                        <div className={`font-bold mt-0.5 ${opt.expectedWaste > 100 ? 'text-rose-600' : 'text-emerald-700'}`}>
                          {opt.expectedWaste} units
                        </div>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-md border border-slate-100">
                        <div className="text-slate-500 text-[10px] font-medium uppercase">Stockout Risk</div>
                        <div className={`font-bold mt-0.5 ${opt.stockoutRisk > 20 ? 'text-rose-600' : 'text-emerald-700'}`}>
                          {opt.stockoutRisk}%
                        </div>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-md border border-slate-100">
                        <div className="text-slate-500 text-[10px] font-medium uppercase">Cost Impact</div>
                        <div className="font-bold text-slate-900 mt-0.5">
                          ₹{opt.costImpact.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <p className="text-[12px] text-slate-600 mt-2 leading-relaxed">
                      {opt.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* TRANSPORT CONSTRAINTS */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
              <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Logistics Constraint Check</span>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-slate-700 font-medium flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-slate-400" />
                  {decision.transportConstraints.route} ({decision.transportConstraints.durationHours}h transit)
                </span>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded uppercase tracking-wider">
                  Feasible
                </span>
              </div>
            </div>

          </div>
        ) : null}

        {/* Footer Action Buttons */}
        <div className="flex items-center justify-between gap-3 pt-5 mt-6 border-t border-slate-100">
          <button
            onClick={() => {
              if (decision) {
                closeDecisionDrawer();
                openBatchPassport(decision.batchId);
              }
            }}
            className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[13px] font-medium shadow-sm transition-colors"
          >
            Batch Passport
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (decision) {
                  closeDecisionDrawer();
                  openApprovalModal(decision);
                }
              }}
              className="px-4 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white font-semibold text-[13px] shadow-sm transition-colors"
            >
              Approve Action
            </button>
            <button
              onClick={closeDecisionDrawer}
              className="px-4 py-2 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 text-[13px] font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
