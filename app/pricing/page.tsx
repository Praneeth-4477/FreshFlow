'use client';

import React, { useEffect, useState } from 'react';
import { TrendingDown, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useApp } from '@/lib/context/AppContext';
import { PricingRecommendation } from '@/lib/types';
import { getPricingRecommendations, simulateDiscount } from '@/lib/api/pricingService';

export default function PricingPage() {
  const { refreshTrigger } = useApp();
  const [recommendations, setRecommendations] = useState<PricingRecommendation[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<PricingRecommendation | null>(null);
  const [sliderMarkdown, setSliderMarkdown] = useState<number>(25);
  const [simulatedResult, setSimulatedResult] = useState<PricingRecommendation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPricingRecommendations()
      .then(data => {
        setRecommendations(data);
        if (data.length > 0) {
          setSelectedBatch(data[0]);
          setSliderMarkdown(data[0].recommendedMarkdownPct);
          setSimulatedResult(data[0]);
        }
      })
      .finally(() => setLoading(false));
  }, [refreshTrigger]);

  const handleSliderChange = (newMarkdown: number) => {
    setSliderMarkdown(newMarkdown);
    if (selectedBatch) {
      simulateDiscount(selectedBatch.batchId, newMarkdown).then(res => setSimulatedResult(res));
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-300 p-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-slate-500" />
            Dynamic Markdown
          </h1>
          <p className="text-[13px] text-slate-500 mt-1">
            Algorithmic price elasticity optimization to maximize sell-through velocity prior to batch expiration.
          </p>
        </div>

        <div className="surface-card rounded-md px-4 py-2 text-center shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">Recoverable Revenue</div>
          <div className="text-emerald-700 font-bold text-sm mt-0.5">₹1.84 Lakhs / mo</div>
        </div>
      </div>

      {/* PRICING CARDS & SIMULATOR GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recommended Markdown Cards */}
        <div className="lg:col-span-2 space-y-4">
          {recommendations.map(item => {
            const isSelected = selectedBatch?.id === item.id;

            return (
              <div
                key={item.id}
                onClick={() => {
                  setSelectedBatch(item);
                  setSliderMarkdown(item.recommendedMarkdownPct);
                  setSimulatedResult(item);
                }}
                className={`p-6 rounded-xl border cursor-pointer transition-all ${
                  isSelected ? 'border-orange-400 bg-orange-50/30 shadow-md' : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Batch #{item.batchId} • {item.location}
                    </span>
                    <h3 className="text-[16px] font-bold text-slate-900 mt-0.5">{item.sku}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-medium text-slate-500">Recommended Markdown:</span>
                    <span className="text-[12px] font-bold text-orange-700 bg-orange-100 px-3 py-1 rounded-md shadow-sm border border-orange-200">
                      -{item.recommendedMarkdownPct}% DISCOUNT
                    </span>
                  </div>
                </div>

                {/* Main Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4 text-center text-[12px]">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 shadow-sm">
                    <div className="text-[11px] text-slate-500 font-medium">Current Price</div>
                    <div className="font-bold text-slate-900 mt-0.5">₹{item.currentPrice}</div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 shadow-sm">
                    <div className="text-[11px] text-slate-500 font-medium">Optimized Price</div>
                    <div className="font-bold text-emerald-700 mt-0.5">₹{item.recommendedPrice}</div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 shadow-sm">
                    <div className="text-[11px] text-slate-500 font-medium">Sell-Through</div>
                    <div className="font-bold text-slate-900 mt-0.5">{item.expectedSellThroughPct}%</div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 shadow-sm">
                    <div className="text-[11px] text-slate-500 font-medium">Revenue Recovered</div>
                    <div className="font-bold text-emerald-700 mt-0.5">₹{item.expectedRevenueRecovered.toLocaleString()}</div>
                  </div>
                </div>

                {/* Waste Reduction Comparison */}
                <div className="bg-white p-3.5 rounded-lg border border-slate-200 flex items-center justify-between text-[12px] shadow-sm">
                  <div className="text-slate-600 font-medium">
                    Expected Waste without discount: <strong className="text-rose-600 font-bold">{item.expectedWasteWithoutDiscount} units</strong>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                  <div className="text-emerald-700 font-medium">
                    With discount: <strong className="font-bold">{item.expectedWasteWithDiscount} units</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Discount Simulator & Elasticity Curve */}
        <div className="lg:col-span-1 surface-card p-6 rounded-xl border border-slate-200 space-y-5 text-[13px]">
          <h3 className="text-[13px] font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
            Simulate Markdown Elasticity
          </h3>

          {simulatedResult && (
            <div className="space-y-5">
              {/* Product Title */}
              <div>
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Selected Batch</span>
                <div className="text-[15px] font-bold text-slate-900 mt-0.5">{simulatedResult.sku}</div>
              </div>

              {/* Slider */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex justify-between font-medium">
                  <span className="text-slate-700">Markdown %:</span>
                  <span className="text-orange-600 font-bold text-[14px]">-{sliderMarkdown}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={sliderMarkdown}
                  onChange={e => handleSliderChange(Number(e.target.value))}
                  className="w-full accent-orange-500 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-medium text-slate-500">
                  <span>0% (No discount)</span>
                  <span>50% (Flash sale)</span>
                </div>
              </div>

              {/* Simulated Outcome Card */}
              <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-xl space-y-2">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2 mb-2">Simulated Impact</div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">New Price:</span>
                  <span className="text-slate-900 font-bold">₹{simulatedResult.recommendedPrice}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Expected Sell-Through:</span>
                  <span className="text-slate-900 font-bold">{simulatedResult.expectedSellThroughPct}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 font-medium">Waste Remaining:</span>
                  <span className="text-rose-600 font-bold">{simulatedResult.expectedWasteWithDiscount} units</span>
                </div>
                <div className="flex justify-between text-[14px] pt-3 mt-1 border-t border-slate-100">
                  <span className="text-slate-900 font-bold">Recovered Revenue:</span>
                  <span className="text-emerald-700 font-bold">₹{simulatedResult.expectedRevenueRecovered.toLocaleString()}</span>
                </div>
              </div>

              {/* Elasticity Curve Graph */}
              <div className="space-y-2">
                <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Price vs. Sell-Through Curve</span>
                <div className="h-48 w-full bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={simulatedResult.priceElasticityData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="price" stroke="#64748b" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
                      <YAxis stroke="#64748b" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      <Line type="monotone" dataKey="sellThrough" name="Sell-Through %" stroke="#f97316" strokeWidth={3} dot={{ r: 4, fill: '#ffffff', stroke: '#f97316', strokeWidth: 2 }} activeDot={{ r: 6, fill: '#f97316' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
