'use client';

import React from 'react';
import { Sparkles, ChevronRight, ChevronLeft, X, CheckCircle2, Play } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';

const DEMO_STEPS = [
  {
    step: 1,
    title: '1. Autonomous Monitoring',
    desc: 'FreshFlow AI continuously monitors stock, demand, shelf life, and transportation constraints across all regional nodes.'
  },
  {
    step: 2,
    title: '2. Detecting Imminent Stockout',
    desc: 'Vellore Store has only 100 units of Fresh Milk 1L left (0.33 days of supply) with 300 units/day demand. Stockout in ~8 hours!'
  },
  {
    step: 3,
    title: '3. Identifying Surplus Batches',
    desc: 'Bangalore Distribution Center holds 800 surplus milk units (#MILK-4821) with 18 hours of shelf life remaining.'
  },
  {
    step: 4,
    title: '4. Transport Feasibility Validation',
    desc: 'Logistics Agent validates Bangalore → Vellore route (212 km, 6.5h transit). Transit time < 18h remaining shelf life.'
  },
  {
    step: 5,
    title: '5. What-If Scenario Evaluation',
    desc: 'AI compares Option A (Do Nothing: 620 units waste), Option B (Reorder: ₹18.5k cost), Option C (Redistribute 600 units).'
  },
  {
    step: 6,
    title: '6. AI Decision Selection',
    desc: 'Decision Orchestrator selects Option C (Redistribute 600 units). Highest overall score (91/100).'
  },
  {
    step: 7,
    title: '7. Human-in-the-Loop Safeguard',
    desc: 'Because value > ₹25,000, AI requests explicit Human Approval before dispatching logistics order.'
  },
  {
    step: 8,
    title: '8. User Approves Action',
    desc: 'Commander approves redistribution. Order dispatched to Bangalore DC logistics queue.'
  },
  {
    step: 9,
    title: '9. Inject Stress Test Disruption',
    desc: 'Simulating unexpected truck breakdown on NH-44 highway. Previous plan invalidated!'
  },
  {
    step: 10,
    title: '10. Dynamic AI Replanning',
    desc: 'AI detects invalid route and replans instantly to Hyderabad DC (300 units via Express Transit, 5.2h).'
  },
  {
    step: 11,
    title: '11. Dynamic Markdown Pricing',
    desc: 'Pricing Agent applies 25% discount to Greek Yogurt batch in Bangalore to recover ₹22,400 revenue before expiry.'
  },
  {
    step: 12,
    title: '12. Cumulative Impact',
    desc: '12,480 kg food waste saved, ₹4.82L cost saved, 37 stockouts prevented across the network!'
  }
];

export const DemoWalkthrough: React.FC = () => {
  const { demoModeActive, demoStep, nextDemoStep, prevDemoStep, exitDemo } = useApp();

  if (!demoModeActive) return null;

  const current = DEMO_STEPS[demoStep - 1] || DEMO_STEPS[0];

  return (
    <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border-b border-emerald-500/40 p-4 sticky top-16 z-20 shadow-xl backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Step Indicator & Content */}
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-mono font-black text-sm shrink-0">
            {demoStep}/12
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
              <h3 className="text-sm font-extrabold text-slate-100 font-mono">
                {current.title}
              </h3>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 max-w-2xl leading-snug">
              {current.desc}
            </p>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={prevDemoStep}
            disabled={demoStep === 1}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-700 text-xs font-medium"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-mono text-emerald-400 font-semibold px-2">
            Step {demoStep} of 12
          </span>

          <button
            onClick={nextDemoStep}
            disabled={demoStep === 12}
            className="flex items-center gap-1 py-1.5 px-3 rounded-lg bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 text-xs disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={exitDemo}
            className="p-1.5 ml-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
