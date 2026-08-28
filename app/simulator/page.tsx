'use client';

import React, { useEffect, useState } from 'react';
import {
  FlaskConical,
  Play,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import { useApp } from '@/lib/context/AppContext';
import { SimulationResult } from '@/lib/types';
import { simulateScenario } from '@/lib/api/simulationService';

export default function SimulatorPage() {
  const [sku, setSku] = useState('Fresh Milk 1L');
  const [source, setSource] = useState('Bangalore Distribution Center');
  const [destination, setDestination] = useState('Vellore Store');
  const [quantity, setQuantity] = useState(600);
  const [demand, setDemand] = useState(300);
  const [shelfLife, setShelfLife] = useState(18);
  const [transportTime, setTransportTime] = useState(6.5);
  const [activeDisruption, setActiveDisruption] = useState('None');

  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    runSimulation();
  }, []);

  const runSimulation = () => {
    setSimulating(true);
    simulateScenario({
      sku,
      sourceLocation: source,
      destinationLocation: destination,
      quantity,
      currentDemand: demand,
      shelfLifeHours: shelfLife,
      transportTimeHours: transportTime,
      disruption: activeDisruption
    })
      .then(res => setSimResult(res))
      .finally(() => setSimulating(false));
  };

  const applyPreset = (presetName: string) => {
    switch (presetName) {
      case 'demand_40':
        setDemand(420);
        setActiveDisruption('Festival Spike (+40% demand)');
        break;
      case 'delay_6h':
        setTransportTime(12.5);
        setActiveDisruption('Transport Delay +6h');
        break;
      case 'cold_failure':
        setShelfLife(8);
        setActiveDisruption('Cold Storage Failure (Rapid Expiry)');
        break;
      default:
        setDemand(300);
        setTransportTime(6.5);
        setShelfLife(18);
        setActiveDisruption('None');
        break;
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-300 p-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-slate-500" />
            Strategic Scenario Engine
          </h1>
          <p className="text-[13px] text-slate-500 mt-1">
            Test supply chain decisions, disruption scenarios & 72-hour trajectories before committing resources.
          </p>
        </div>

        <button
          onClick={runSimulation}
          disabled={simulating}
          className="flex items-center gap-2 px-5 py-2 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-medium text-[13px] shadow-sm transition-all disabled:opacity-50"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{simulating ? 'Simulating Trajectory...' : 'Run Simulation'}</span>
        </button>
      </div>

      {/* CONTROLS & SCENARIOS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Scenario Parameter Sliders */}
        <div className="lg:col-span-1 surface-card p-5 rounded-xl space-y-4 text-[13px]">
          <h3 className="font-semibold text-slate-900 border-b border-slate-100 pb-2">
            Simulation Parameters
          </h3>

          {/* SKU Select */}
          <div className="space-y-1">
            <label className="text-slate-600 font-medium">Target Product SKU</label>
            <select
              value={sku}
              onChange={e => setSku(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-md p-2 text-slate-900 outline-none focus:border-orange-500 shadow-sm"
            >
              <option value="Fresh Milk 1L">Fresh Milk 1L</option>
              <option value="Greek Yogurt 400g">Greek Yogurt 400g</option>
              <option value="Artisan Bread 400g">Artisan Bread 400g</option>
              <option value="Organic Apples 1kg">Organic Apples 1kg</option>
            </select>
          </div>

          {/* Source & Destination */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-600 font-medium">Source Node</label>
              <select
                value={source}
                onChange={e => setSource(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-md p-2 text-slate-900 outline-none focus:border-orange-500 shadow-sm"
              >
                <option value="Bangalore Distribution Center">Bangalore DC</option>
                <option value="Hyderabad Distribution Center">Hyderabad DC</option>
                <option value="Chennai Central Warehouse">Chennai Depot</option>
              </select>
            </div>
            <div>
              <label className="text-slate-600 font-medium">Destination</label>
              <select
                value={destination}
                onChange={e => setDestination(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-md p-2 text-slate-900 outline-none focus:border-orange-500 shadow-sm"
              >
                <option value="Vellore Store">Vellore Store</option>
                <option value="Coimbatore Store">Coimbatore Store</option>
                <option value="Pondicherry Store">Pondicherry Store</option>
              </select>
            </div>
          </div>

          {/* Quantity Slider */}
          <div className="space-y-1 pt-2">
            <div className="flex justify-between text-slate-700">
              <span className="font-medium">Redistribution Qty:</span>
              <span className="text-slate-900 font-bold">{quantity} units</span>
            </div>
            <input
              type="range"
              min={100}
              max={1000}
              step={50}
              value={quantity}
              onChange={e => setQuantity(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>

          {/* Daily Demand Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-slate-700">
              <span className="font-medium">Current Demand:</span>
              <span className="text-slate-900 font-bold">{demand} units/day</span>
            </div>
            <input
              type="range"
              min={100}
              max={600}
              step={20}
              value={demand}
              onChange={e => setDemand(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>

          {/* Shelf Life Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-slate-700">
              <span className="font-medium">Remaining Shelf Life:</span>
              <span className="text-slate-900 font-bold">{shelfLife} hours</span>
            </div>
            <input
              type="range"
              min={4}
              max={72}
              step={2}
              value={shelfLife}
              onChange={e => setShelfLife(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>

          {/* Transport Time Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-slate-700">
              <span className="font-medium">Transport Duration:</span>
              <span className="text-slate-900 font-bold">{transportTime} hours</span>
            </div>
            <input
              type="range"
              min={2}
              max={24}
              step={0.5}
              value={transportTime}
              onChange={e => setTransportTime(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>

          {/* Transport Feasibility Check Banner */}
          <div className={`p-3 rounded-md border text-[11px] font-medium leading-tight ${
            transportTime >= shelfLife
              ? 'bg-rose-50 text-rose-700 border-rose-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}>
            {transportTime >= shelfLife ? (
              <span>⚠ INFEASIBLE: Transport duration ({transportTime}h) exceeds Shelf life ({shelfLife}h). Food spoils in transit.</span>
            ) : (
              <span>✓ FEASIBLE: Transport duration leaves a {(shelfLife - transportTime).toFixed(1)}h shelf buffer upon arrival.</span>
            )}
          </div>

          {/* Presets */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-slate-500 font-medium text-[11px] uppercase tracking-wider">Inject Disruption</span>
            <div className="grid grid-cols-2 gap-2 text-[12px]">
              <button onClick={() => applyPreset('demand_40')} className="p-2 rounded-md bg-white border border-slate-200 hover:border-orange-500 text-slate-700 text-left shadow-sm">
                ⚡ Demand +40%
              </button>
              <button onClick={() => applyPreset('delay_6h')} className="p-2 rounded-md bg-white border border-slate-200 hover:border-orange-500 text-slate-700 text-left shadow-sm">
                🚛 Route +6h
              </button>
              <button onClick={() => applyPreset('cold_failure')} className="p-2 rounded-md bg-white border border-slate-200 hover:border-rose-500 text-slate-700 text-left shadow-sm">
                ❄ Cold Failure
              </button>
              <button onClick={() => applyPreset('default')} className="p-2 rounded-md bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-600 text-left shadow-sm">
                🔄 Reset 
              </button>
            </div>
          </div>
        </div>

        {/* 72-HOUR TRAJECTORY GRAPH & COMPARISON */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Recharts 72-Hour Inventory Graph */}
          <div className="surface-card p-6 rounded-xl space-y-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-[16px] font-semibold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-slate-500" />
                  72-Hour Trajectory
                </h3>
                <p className="text-[13px] text-slate-500 mt-0.5">Projected stockout risk vs algorithmic redistribution</p>
              </div>
              <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                LATEST MODEL 
              </span>
            </div>

            {simResult && (
              <div className="h-64 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={simResult.trajectory72h}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="hour" stroke="#64748b" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                      itemStyle={{ fontSize: '11px', fontWeight: 500 }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                    <Line type="monotone" dataKey="noAction" name="Do Nothing (Stockout)" stroke="#f43f5e" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="aiIntervention" name="AI Redistribution Intervention" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* SCENARIO METRICS COMPARISON MATRIX */}
          {simResult && (
            <div className="surface-card p-6 rounded-xl space-y-4">
              <h3 className="text-[14px] font-semibold text-slate-900 border-b border-slate-100 pb-2">
                Multi-Strategy Tradeoff Matrix
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px] border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <th className="px-4 py-3 font-medium">Strategy</th>
                      <th className="px-4 py-3 font-medium">Expected Waste</th>
                      <th className="px-4 py-3 font-medium">Stockout Risk</th>
                      <th className="px-4 py-3 font-medium">Total Cost</th>
                      <th className="px-4 py-3 font-medium">Service Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="bg-white hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-rose-600">Do Nothing</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{simResult.baseline.expectedWaste} units</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{simResult.baseline.stockoutProb}%</td>
                      <td className="px-4 py-3 font-medium text-slate-900">₹{simResult.baseline.totalCost.toLocaleString()}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{simResult.baseline.serviceLevel}%</td>
                    </tr>
                    <tr className="bg-white hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3.5 font-medium text-slate-700">Emergency Reorder</td>
                      <td className="px-4 py-3 text-slate-600">{simResult.alternative.expectedWaste} units</td>
                      <td className="px-4 py-3 text-slate-600">{simResult.alternative.stockoutProb}%</td>
                      <td className="px-4 py-3 text-slate-600">₹{simResult.alternative.totalCost.toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600">{simResult.alternative.serviceLevel}%</td>
                    </tr>
                    <tr className="bg-emerald-50/50 hover:bg-emerald-50 transition-colors border-l-2 border-l-emerald-500 relative">
                      <td className="px-4 py-3.5 font-bold text-emerald-700 flex items-center gap-1.5">
                        <Zap className="w-4 h-4 fill-emerald-500" />
                        AI Redistribute
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">{simResult.aiPlan.expectedWaste} units</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{simResult.aiPlan.stockoutProb}%</td>
                      <td className="px-4 py-3 font-bold text-slate-900">₹{simResult.aiPlan.totalCost.toLocaleString()}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{simResult.aiPlan.serviceLevel}%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 72-HOUR TIMELINE VISUAL STAGE SEQUENCE */}
          <div className="surface-card p-6 rounded-xl border border-slate-200">
            <h3 className="text-[13px] font-medium text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
              Sequential Execution Timeline
            </h3>

            <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 text-center text-[12px]">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col justify-center">
                <div className="text-emerald-600 font-bold mb-1">NOW</div>
                <div className="text-[11px] text-slate-500 leading-tight">100 units stock in Vellore</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col justify-center">
                <div className="text-orange-600 font-bold mb-1">+6 HOURS</div>
                <div className="text-[11px] text-slate-500 leading-tight">Truck departs BGLR</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col justify-center">
                <div className="text-emerald-600 font-bold mb-1">+12 HOURS</div>
                <div className="text-[11px] text-slate-500 leading-tight">600 units arrive Vellore</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col justify-center">
                <div className="text-slate-700 font-bold mb-1">+24 HOURS</div>
                <div className="text-[11px] text-slate-500 leading-tight">380 units remaining</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col justify-center">
                <div className="text-slate-700 font-bold mb-1">+48 HOURS</div>
                <div className="text-[11px] text-slate-500 leading-tight">Waste risk drops to 12%</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-col justify-center">
                <div className="text-emerald-600 font-bold mb-1">+72 HOURS</div>
                <div className="text-[11px] text-slate-500 leading-tight">Batch fully sold out!</div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
