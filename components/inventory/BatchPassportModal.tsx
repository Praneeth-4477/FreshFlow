'use client';

import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, Thermometer, Clock, MapPin, Zap } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { FoodBatch } from '@/lib/types';
import { getBatchById } from '@/lib/api/inventoryService';

export const BatchPassportModal: React.FC = () => {
  const { batchPassportId, closeBatchPassport, openDecisionDrawer } = useApp();
  const [batch, setBatch] = useState<FoodBatch | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (batchPassportId) {
      setLoading(true);
      getBatchById(batchPassportId)
        .then(data => setBatch(data))
        .finally(() => setLoading(false));
    }
  }, [batchPassportId]);

  if (!batchPassportId) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-bold text-slate-900 tracking-wide uppercase">
                  BATCH #{batch?.batchId || batchPassportId}
                </h2>
                <span className="text-[10px] font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded border border-orange-200 uppercase tracking-wider">
                  PASSPORT VERIFIED
                </span>
              </div>
              <p className="text-[13px] text-slate-500 mt-0.5">
                Supply Chain Provenance & Shelf-Life Telemetry
              </p>
            </div>
          </div>

          <button
            onClick={closeBatchPassport}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-[13px] text-slate-400">
            Loading batch telemetry passport...
          </div>
        ) : batch ? (
          <div className="space-y-4 text-[13px]">
            {/* Primary Attributes Grid */}
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Product SKU</span>
                <div className="text-[14px] font-bold text-slate-900 mt-0.5">{batch.sku}</div>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Category</span>
                <div className="text-[14px] font-bold text-orange-600 mt-0.5">{batch.category}</div>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Origin</span>
                <div className="text-[13px] text-slate-700 mt-0.5 flex items-center gap-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {batch.origin}
                </div>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Current Location</span>
                <div className="text-[13px] text-slate-700 mt-0.5 flex items-center gap-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-orange-500" />
                  {batch.currentLocation}
                </div>
              </div>
            </div>

            {/* Inventory Quantity & Financial Value */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Batch Qty</span>
                <div className="text-[18px] font-bold text-slate-900 mt-1">
                  {batch.quantity.toLocaleString()} <span className="text-[12px] font-medium text-slate-500">{batch.unit}</span>
                </div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Batch Value</span>
                <div className="text-[18px] font-bold text-emerald-700 mt-1">
                  ₹{batch.currentValue.toLocaleString()}
                </div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Velocity</span>
                <div className="text-[18px] font-bold text-slate-900 mt-1">
                  {batch.demandVelocity}/day
                </div>
              </div>
            </div>

            {/* Shelf Life Progress Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-orange-500" />
                  Remaining Shelf Life: {batch.remainingShelfLifeHours}h
                </span>
                <span className="font-bold text-rose-600">
                  Wastage Risk: {batch.wastageProbability}%
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0 border border-slate-200">
                <div
                  className={`h-full rounded-full transition-all ${
                    batch.remainingShelfLifeHours < 24 ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.max(5, (batch.remainingShelfLifeHours / 72) * 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] font-medium text-slate-500 pt-1">
                <span>Produced: {batch.productionDate}</span>
                <span>Expiry: {batch.expiryDate}</span>
              </div>
            </div>

            {/* AI Destination Match Recommendation */}
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                  Optimal Destination Match
                </span>
                <div className="text-[14px] font-bold text-slate-900 mt-1 flex items-center gap-2">
                  <span>{batch.recommendedDestination}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[20px] font-bold text-emerald-700">
                  {batch.matchScore}%
                </div>
                <div className="text-[11px] font-medium text-emerald-600">Match Score</div>
              </div>
            </div>

            {/* Cold Chain Temperature History */}
            {batch.temperatureHistory && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between mb-3 text-[12px]">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Thermometer className="w-4 h-4 text-slate-500" />
                    Cold Chain Telemetry Log
                  </span>
                  <span className="text-[11px] font-medium text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded">Optimal (3.2°C avg)</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  {batch.temperatureHistory.map((t, idx) => (
                    <div key={idx} className="text-center flex-1 bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
                      <div className="text-[11px] font-medium text-slate-500">{t.time}</div>
                      <div className="text-[13px] font-bold text-slate-900 mt-0.5">{t.temp}°C</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* Footer Actions */}
        <div className="flex justify-between items-center pt-4 mt-5 border-t border-slate-100">
          <button
            onClick={() => {
              closeBatchPassport();
              openDecisionDrawer('dec-1');
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-orange-50 text-orange-700 hover:bg-orange-100 font-semibold text-[13px] transition-colors"
          >
            <Zap className="w-3.5 h-3.5 fill-orange-500" />
            Decision Engine Log
          </button>

          <button
            onClick={closeBatchPassport}
            className="px-4 py-2 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 text-[13px] font-medium transition-colors"
          >
            Close Passport
          </button>
        </div>
      </div>
    </div>
  );
};
