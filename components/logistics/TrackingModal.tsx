'use client';

import React, { useEffect, useState } from 'react';
import { X, Navigation2, Clock, MapPin, Activity, ShieldCheck, AlertTriangle } from 'lucide-react';
import dynamic from 'next/dynamic';
import { TransportRoute } from '@/lib/types';

const TrackingModalMap = dynamic(
  () => import('./TrackingModalMap'),
  { 
    ssr: false, 
    loading: () => (
      <div className="w-full h-full bg-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-2 text-slate-400 text-sm font-bold uppercase tracking-wider">
          <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin"></div>
          Loading Map Terrain...
        </div>
      </div>
    )
  }
);

interface TrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  route: TransportRoute | null;
}

export default function TrackingModal({ isOpen, onClose, route }: TrackingModalProps) {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => { document.body.style.overflow = 'auto'; };
  }, [isOpen]);

  if (!mounted || !isOpen || !route) return null;

  // Simulate a steady tracking progress based on something deterministic or just a fixed value for the snapshot
  const progressPercent = 0.65; // Fixed 65% completed

  const distanceRemaining = Math.round(route.distanceKm * (1 - progressPercent));
  const distanceTraveled = route.distanceKm - distanceRemaining;
  const hoursRemainingInt = Math.floor(route.transportHours * (1 - progressPercent));
  const minsRemainingInt = Math.round((route.transportHours * (1 - progressPercent) % 1) * 60);
  const avgSpeed = Math.round(route.distanceKm / route.transportHours);

  const isInfeasible = route.status === 'INFEASIBLE';
  const isRisky = route.status === 'RISKY';

  return (
    <div className="fixed inset-0 z-[9999] flex fade-in bg-slate-900/60 backdrop-blur-sm p-4 md:p-8 items-center justify-center">
      <div className="bg-white w-full max-w-7xl h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative clip-path-bounds">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-50 bg-white/90 hover:bg-white text-slate-600 hover:text-slate-900 p-2 rounded-full shadow-lg transition-transform hover:scale-105 border border-slate-200"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Telemetry Tracking Panel */}
        <div className="w-full md:w-96 bg-white shrink-0 border-r border-slate-200 flex flex-col h-full z-10">
          
          <div className="p-6 border-b border-slate-100 flex-1 overflow-y-auto">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-slate-100 rounded-lg">
                <Navigation2 className="w-5 h-5 text-slate-700" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 leading-tight">Live Tracking</h2>
                <div className="text-xs text-slate-500 font-medium uppercase tracking-wider">Route ID: {route.id}</div>
              </div>
            </div>

            {/* Path visualization */}
            <div className="relative pl-3 mb-8">
              <div className="absolute top-2.5 bottom-2.5 left-[15px] w-0.5 bg-slate-200"></div>
              
              <div className="flex items-start gap-4 mb-6 relative">
                <div className={`w-3 h-3 rounded-full mt-1.5 z-10 ${isInfeasible ? 'bg-rose-500' : 'bg-emerald-500'} ring-4 ring-white shadow-sm`}></div>
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-0.5">Origin</div>
                  <div className="font-semibold text-slate-900 text-[15px]">{route.source}</div>
                  <div className="text-xs text-slate-500 mt-0.5">Dispatched: 08:30 AM</div>
                </div>
              </div>

              <div className="flex items-start gap-4 relative">
                <div className="w-3 h-3 rounded-full mt-1.5 z-10 bg-slate-400 ring-4 ring-white shadow-sm"></div>
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-0.5">Destination</div>
                  <div className="font-semibold text-slate-900 text-[15px]">{route.destination}</div>
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100 w-full mb-6"></div>

            {/* Telemetry Stats */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-orange-500" /> Computed Flight Plan
              </h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> ETA
                  </div>
                  <div className="text-lg font-bold text-slate-900">
                    {hoursRemainingInt}h {minsRemainingInt}m
                  </div>
                </div>
                
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Remaining
                  </div>
                  <div className="text-lg font-bold text-slate-900">
                    {distanceRemaining} km
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 flex items-center gap-1">
                    <Activity className="w-3 h-3" /> Traveled
                  </div>
                  <div className="text-lg font-bold text-slate-900">
                    {distanceTraveled.toFixed(1)} km
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1 flex items-center gap-1">
                    <Navigation2 className="w-3 h-3" /> Est. Speed
                  </div>
                  <div className="text-lg font-bold text-slate-900">
                    {avgSpeed} km/h
                  </div>
                </div>
              </div>
            </div>

            {isInfeasible && (
              <div className="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-sm shadow-none">
                  <span className="font-bold block mb-1">Route Reject Risk</span>
                  Transport exceeds remaining shelf life. ETA breaches safety thresholds.
                </div>
              </div>
            )}
            
            {isRisky && (
              <div className="mt-6 p-4 bg-amber-50 border border-amber-100 rounded-xl text-amber-800 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-sm shadow-none">
                  <span className="font-bold block mb-1">Route Warning</span>
                  Tight margin. Transit buffer is exceptionally low for this run.
                </div>
              </div>
            )}
            
            {!isInfeasible && !isRisky && (
              <div className="mt-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-sm shadow-none">
                  <span className="font-bold block mb-1">Viable Transit</span>
                  ETA is safely within required shelf-life limits. Route secured.
                </div>
              </div>
            )}

          </div>
          
          <div className="p-4 bg-slate-50 border-t border-slate-200">
             <button 
               onClick={onClose}
               className="w-full py-2.5 bg-white border border-slate-300 text-slate-700 font-bold rounded-lg shadow-sm hover:bg-slate-50 transition-colors"
             >
               Close Dashboard
             </button>
          </div>
        </div>

        {/* Right Side: Map Container */}
        <div className="flex-1 h-64 md:h-full bg-slate-100 relative">
          <TrackingModalMap 
             source={route.source} 
             destination={route.destination} 
             status={route.status}
             progressPercent={progressPercent}
          />
        </div>
      </div>
    </div>
  );
}
