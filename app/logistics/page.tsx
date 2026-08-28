'use client';

import React, { useEffect, useState } from 'react';
import { Truck, MapPin, AlertTriangle, ArrowRight, XCircle, CheckCircle2, Search } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { TransportRoute, LocationInfo } from '@/lib/types';
import { getRoutes } from '@/lib/api/logisticsService';
import { getLocations } from '@/lib/api/inventoryService';
import MapWrapper from '@/components/logistics/MapWrapper';
import TrackingModal from '@/components/logistics/TrackingModal';

export default function LogisticsPage() {
  const { refreshTrigger, openBatchPassport } = useApp();
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [locations, setLocations] = useState<LocationInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState<TransportRoute | null>(null);

  useEffect(() => {
    Promise.all([getRoutes(), getLocations()])
      .then(([r, l]) => {
        setRoutes(r);
        setLocations(l);
      })
      .finally(() => setLoading(false));
  }, [refreshTrigger]);

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-300 p-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <Truck className="w-5 h-5 text-slate-500" />
            Logistics Network & Route Map
          </h1>
          <p className="text-[13px] text-slate-500 mt-1">
            Real-time cold-chain transit optimization, node status & routing.
          </p>
        </div>

        <div className="surface-card rounded-md px-4 py-2 text-center shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">Active Transit Routes</div>
          <div className="text-emerald-700 font-bold text-sm mt-0.5">{routes.length} Regional Vectors</div>
        </div>
      </div>

      {/* GEOGRAPHIC NETWORK NODE VISUALIZATION CANVAS */}
      <div className="surface-card p-6 rounded-xl border border-slate-200">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <h3 className="text-[13px] font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            South India Regional Supply Topology
          </h3>
          <div className="flex items-center gap-4 text-[12px] font-medium">
            <span className="flex items-center gap-1.5 text-emerald-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Viable Route
            </span>
            <span className="flex items-center gap-1.5 text-amber-700">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Risky Margin
            </span>
            <span className="flex items-center gap-1.5 text-rose-700">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Route Rejected
            </span>
          </div>
        </div>

        {/* Nodes Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-4 relative text-[13px]">
          
          {/* Bangalore Node */}
          <div className="bg-white border-2 border-emerald-400 p-4 rounded-xl space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">Bangalore DC</span>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded uppercase">
                800 SURPLUS UNITS
              </span>
            </div>
            <div className="text-[12px] text-slate-600">Stock: 8,200 u • Demand: 1,500/d</div>
            <div className="text-[11px] text-emerald-700 font-semibold">
              Highest Risk: Fresh Milk 1L (18h left)
            </div>
          </div>

          {/* Hyderabad Node */}
          <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">Hyderabad DC</span>
              <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded">
                HEALTHY
              </span>
            </div>
            <div className="text-[12px] text-slate-600">Stock: 9,800 u • Demand: 1,800/d</div>
          </div>

          {/* Chennai Node */}
          <div className="bg-white border border-amber-200 p-4 rounded-xl space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">Chennai Warehouse</span>
              <span className="text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded">
                WATCH
              </span>
            </div>
            <div className="text-[12px] text-slate-600">Stock: 5,400 u • Demand: 820/d</div>
          </div>

          {/* Vellore Node */}
          <div className="bg-rose-50 border-2 border-rose-400 p-4 rounded-xl space-y-2 relative shadow-md md:col-span-3 lg:col-span-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-rose-700">Vellore Store</span>
              <span className="text-[10px] font-bold bg-rose-500 text-white px-2 py-0.5 rounded animate-pulse shadow-sm">
                CRITICAL STOCKOUT
              </span>
            </div>
            <div className="text-[12px] text-rose-800">Stock: 100 u • Demand: 300/d (DOS: 0.33)</div>
            <div className="text-[11px] text-rose-700 font-semibold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              Imminent Stockout in ~8 Hours!
            </div>
          </div>

        </div>
      </div>

      {/* ROUTE EVALUATION MATRIX */}
      <div className="space-y-4">
        <h2 className="text-[14px] font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <Truck className="w-4 h-4 text-slate-500" />
          Active Route Feasibility Matrix
        </h2>

        <div className="space-y-3">
          {routes.map(rt => {
            const isViable = rt.status === 'VIABLE';
            const isRisky = rt.status === 'RISKY';
            const isInfeasible = rt.status === 'INFEASIBLE';

            return (
              <div
                key={rt.id}
                className={`p-4 rounded-xl border transition-all ${
                  isInfeasible
                    ? 'bg-rose-50 border-rose-200 shadow-sm'
                    : isRisky
                    ? 'bg-amber-50 border-amber-200 shadow-sm'
                    : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex flex-col md:flex-row gap-4 w-full">
                  
                  {/* Left Side: Route Info (Flex 1) */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 text-[13px]">
                      {/* Vector Name & Icon */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-bold text-slate-900">
                          <span>{rt.source}</span>
                          <ArrowRight className="w-4 h-4 text-emerald-600" />
                          <span>{rt.destination}</span>
                        </div>
                        <div className="text-[12px] text-slate-600 font-medium leading-relaxed">
                          Distance: {rt.distanceKm} km • Transit Duration: <strong className="text-slate-900">{rt.transportHours}h</strong><br/>
                          Remaining Shelf Life: <strong className={isInfeasible ? 'text-rose-700' : 'text-orange-600'}>{rt.remainingShelfLifeHours}h</strong>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                          <div className="text-slate-500 text-[11px] uppercase tracking-wider">Est Transit Cost</div>
                          <div className="font-bold text-slate-900">₹{rt.estimatedCost.toLocaleString()}</div>
                        </div>

                        <span className={`px-3 py-1.5 rounded-lg font-bold text-[12px] flex items-center gap-1.5 tracking-wide uppercase shadow-sm ${
                          isInfeasible
                            ? 'bg-rose-500 text-white'
                            : isRisky
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {isInfeasible ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                          {rt.status}
                        </span>
                      </div>
                    </div>

                    {/* Explicit Rejection Reason Notice */}
                    {isInfeasible && rt.rejectionReason && (
                      <div className="mt-4 p-3 rounded-lg bg-white border border-rose-100 text-rose-700 text-[12px] flex items-start gap-2 shadow-sm font-medium">
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                        <div>
                          <strong className="block text-rose-800 tracking-wide uppercase text-[11px] mb-0.5">Route Rejected:</strong>
                          {rt.rejectionReason}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Side: Live Route Map */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl relative overflow-hidden group cursor-pointer" onClick={() => setSelectedRoute(rt)}>
                    <div className="absolute inset-0 bg-slate-900/0 hover:bg-slate-900/10 transition-colors z-10 flex items-center justify-center">
                      <div className="bg-white/90 p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity transform scale-90 group-hover:scale-100 duration-200">
                        <Search className="w-4 h-4 text-slate-700" />
                      </div>
                    </div>
                    <div className="w-48 h-32 pointer-events-none">
                      <MapWrapper 
                        source={rt.source} 
                        destination={rt.destination} 
                        status={rt.status} 
                      />
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tracking Modal Full Overlay */}
      <TrackingModal 
        isOpen={!!selectedRoute}
        onClose={() => setSelectedRoute(null)}
        route={selectedRoute}
      />
    </div>
  );
}
