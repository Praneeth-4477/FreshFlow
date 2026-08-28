'use client';

import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Search,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Filter,
  MoreHorizontal,
  BrainCircuit
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useApp } from '@/lib/context/AppContext';
import { LocationInfo, AIRecommendation, AgentActivity } from '@/lib/types';
import { getLocations } from '@/lib/api/inventoryService';
import { getRecommendations } from '@/lib/api/decisionService';
import { getAgentActivities } from '@/lib/api/agentService';

// Deterministic mock data for the 72-hour forecast chart
const TREND_DATA = Array.from({ length: 30 }).map((_, i) => ({
  time: `Aug ${i + 1}`,
  demand: 1200 + Math.sin(i / 3) * 400 + Math.random() * 200,
  inventory: 800 + (Math.random() * 800),
}));

export default function DashboardPage() {
  const { openDecisionDrawer, openBatchPassport, openApprovalModal, refreshTrigger } = useApp();
  const [locations, setLocations] = useState<LocationInfo[]>([]);
  const [decisions, setDecisions] = useState<AIRecommendation[]>([]);
  const [activities, setActivities] = useState<AgentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getLocations(),
      getRecommendations(),
      getAgentActivities()
    ]).then(([locs, decs, acts]) => {
      setLocations(locs);
      setDecisions(decs);
      setActivities(acts);
    }).finally(() => setLoading(false));
  }, [refreshTrigger]);

  // Calculate actual protected value (assumption: average unit value is ₹150)
  const totalValueProtected = locations.reduce((acc, loc) => acc + (loc.totalInventoryUnits * 150), 0);
  const formattedValueProtected = new Intl.NumberFormat('en-IN', { 
    style: 'currency', 
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(totalValueProtected);

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-300 p-6">
      
      {/* 4 Main KPI Cards matching the Shadcn Admin reference */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1 */}
        <div className="surface-card p-5 rounded-xl">
          <div className="text-[13px] font-medium text-slate-500 mb-1">
            Total Value Saved
          </div>
          <div className="flex items-center gap-3">
            <div className="text-[26px] font-bold text-slate-900 tracking-tight">
              {loading ? '₹...' : formattedValueProtected}
            </div>
            <div className="flex items-center text-[11px] font-medium text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-full">
               <ArrowUpRight className="w-3 h-3 mr-0.5" /> Active Route Yield
            </div>
          </div>
          <div className="text-[12px] text-slate-400 mt-1">Value protected in last 6 months</div>
        </div>

        {/* Card 2 - Tangerine Tint */}
        <div className="surface-card p-5 rounded-xl">
          <div className="text-[13px] font-medium text-slate-500 mb-1">
            Risk Incidents
          </div>
          <div className="flex items-center gap-3">
            <div className="text-[26px] font-bold text-slate-900 tracking-tight">
              1,234
            </div>
            <div className="flex items-center text-[11px] font-medium text-orange-700 bg-orange-100 px-1.5 py-0.5 rounded-full">
               <ArrowDownRight className="w-3 h-3 mr-0.5" /> 20%
            </div>
          </div>
          <div className="text-[12px] text-slate-400 mt-1">Intervention needed immediately</div>
        </div>

        {/* Card 3 */}
        <div className="surface-card p-5 rounded-xl">
          <div className="text-[13px] font-medium text-slate-500 mb-1">
            Active Nodes
          </div>
          <div className="flex items-center gap-3">
            <div className="text-[26px] font-bold text-slate-900 tracking-tight">
              45,678
            </div>
            <div className="flex items-center text-[11px] font-medium text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-full">
               <ArrowUpRight className="w-3 h-3 mr-0.5" /> 12.5%
            </div>
          </div>
          <div className="text-[12px] text-slate-400 mt-1">Network capacity exceeds targets</div>
        </div>

        {/* Card 4 */}
        <div className="surface-card p-5 rounded-xl justify-between flex flex-col">
          <div className="flex items-center justify-between">
            <div className="text-[13px] font-medium text-slate-500 mb-1">Agent Action</div>
            <div className="p-1.5 bg-orange-50 text-orange-600 rounded">
              <BrainCircuit className="w-4 h-4" />
            </div>
          </div>
          <div className="text-[26px] font-bold text-slate-900 tracking-tight mt-1">
            24 ops
          </div>
          <div className="text-[12px] text-slate-400 mt-1">Requires human approval</div>
        </div>

      </div>

      {/* Main Chart Area matching Network Activity */}
      <div className="surface-card rounded-xl overflow-hidden p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-[16px] font-semibold text-slate-900">Network Activity</h2>
            <p className="text-[13px] text-slate-500 mt-0.5">Supply vs Demand flux for the last 30 days</p>
          </div>
          <div className="flex gap-2">
            <select className="text-[13px] border border-slate-200 bg-white rounded-md px-3 py-1.5 outline-none shadow-sm text-slate-700">
               <option>30 Days</option>
            </select>
            <button className="text-[13px] border border-slate-200 bg-white rounded-md px-3 py-1.5 shadow-sm text-slate-700 hover:bg-slate-50">
              View Report
            </button>
          </div>
        </div>

        <div className="flex gap-4 mb-4 text-[12px] font-medium text-slate-500">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-300"></div> Total Inventory
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-orange-500"></div> Active Demand
          </div>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={TREND_DATA} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorDemandOrange" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorInvGray" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#cbd5e1" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#cbd5e1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '13px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                itemStyle={{ fontSize: '12px', fontWeight: 500 }}
              />
              <Area type="monotone" dataKey="inventory" stroke="#94a3b8" strokeWidth={2} fillOpacity={1} fill="url(#colorInvGray)" />
              <Area type="monotone" dataKey="demand" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorDemandOrange)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Logistics & Tracking Locations Data Table */}
      <div className="surface-card rounded-xl overflow-hidden p-6">
        <div className="flex justify-between items-start mb-5">
          <div>
            <h2 className="text-[16px] font-semibold text-slate-900">{locations.length} Locations</h2>
            <p className="text-[13px] text-slate-500 mt-0.5">Recent logistics tracking records with supply, risk status, and network nodes.</p>
          </div>
          <button className="flex items-center gap-1.5 text-[13px] border border-slate-200 bg-white rounded-md px-3 py-1.5 shadow-sm text-slate-700 hover:bg-slate-50 font-medium">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search locations..." 
              className="pl-9 pr-4 py-1.5 border border-slate-200 rounded-md text-[13px] w-[240px] outline-none focus:border-orange-500 shadow-sm"
            />
          </div>
          <button className="flex items-center gap-1.5 text-[13px] border border-slate-200 bg-white rounded-md px-3 py-1.5 shadow-sm text-slate-700 hover:bg-slate-50">
            <Filter className="w-3.5 h-3.5" /> Status
          </button>
          <button className="flex items-center gap-1.5 text-[13px] border border-slate-200 bg-white rounded-md px-3 py-1.5 shadow-sm text-slate-700 hover:bg-slate-50">
             Region Sort
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium whitespace-nowrap">
              <tr>
                <th className="px-5 py-3 font-medium flex items-center gap-2">
                  <input type="checkbox" className="rounded border-slate-300 text-orange-500 focus:ring-orange-500" />
                  Location Node
                </th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Inventory (Units)</th>
                <th className="px-5 py-3 font-medium">Days Supply</th>
                <th className="px-5 py-3 font-medium">Risk Flag</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {locations.map((loc, i) => {
                const isCritical = loc.status === 'CRITICAL';
                return (
                  <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5 flex items-center gap-3">
                       <input type="checkbox" className="rounded border-slate-300 text-orange-500 focus:ring-orange-500" />
                       <div>
                         <div className="font-medium text-slate-900">{loc.name}</div>
                         <div className="text-[12px] text-slate-500">{loc.city} • {loc.type}</div>
                       </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                        isCritical 
                         ? 'bg-rose-50 text-rose-700 border-rose-200' 
                         : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        {isCritical ? 'High Risk' : 'Healthy'}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono">{loc.totalInventoryUnits.toLocaleString()}</td>
                    <td className="px-5 py-3">
                       {loc.daysOfSupply}d
                    </td>
                    <td className="px-5 py-3 text-orange-600 font-medium cursor-pointer hover:underline" onClick={() => openBatchPassport(loc.highestRiskSku)}>
                      {loc.highestRiskSku}
                    </td>
                    <td className="px-5 py-3 text-right">
                       <button className="p-1 text-slate-400 hover:text-slate-600 rounded">
                         <MoreHorizontal className="w-4 h-4" />
                       </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
