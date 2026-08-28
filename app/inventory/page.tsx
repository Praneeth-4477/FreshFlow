'use client';

import React, { useEffect, useState } from 'react';
import { Search, Filter, Boxes, AlertTriangle, ArrowRight, Zap, CheckCircle2, Download } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { InventoryItem } from '@/lib/types';
import { getInventory } from '@/lib/api/inventoryService';

export default function InventoryPage() {
  const { openBatchPassport, dataUncertaintyActive, refreshTrigger } = useApp();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getInventory({ locationId: selectedLocation, category: selectedCategory, search })
      .then(data => setItems(data))
      .finally(() => setLoading(false));
  }, [selectedLocation, selectedCategory, search, refreshTrigger]);

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-300 p-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <Boxes className="w-5 h-5 text-slate-500" />
            Perishable Inventory Control
          </h1>
          <p className="text-[13px] text-slate-500 mt-1">
            Real-time batch shelf-life decay monitoring & inventory risk classification across nodes.
          </p>
        </div>

        {/* Action Counters */}
        <div className="flex items-center gap-3">
          <div className="surface-card rounded-md px-4 py-2 text-center shadow-sm">
            <div className="text-[11px] text-slate-500 font-medium">Total Tracked SKUs</div>
            <div className="text-slate-900 font-bold text-sm mt-0.5">{items.length} Batches</div>
          </div>
          <div className="bg-rose-50 border border-rose-200 rounded-md px-4 py-2 text-center shadow-sm">
            <div className="text-[11px] text-rose-600 font-medium">Critical Risk</div>
            <div className="text-rose-700 font-bold text-sm mt-0.5">
              {items.filter(i => i.status === 'CRITICAL' || i.status === 'AT_RISK').length} Batches
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search SKU, Batch ID, or Location..."
            className="w-full bg-white border border-slate-200 rounded-md pl-9 pr-3 py-1.5 text-[13px] text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-500 shadow-sm"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button className="flex items-center gap-1.5 text-[13px] border border-slate-200 bg-white rounded-md px-3 py-1.5 shadow-sm text-slate-700 hover:bg-slate-50">
            <Filter className="w-3.5 h-3.5" /> Filters
          </button>
          
          <select
            value={selectedLocation}
            onChange={e => setSelectedLocation(e.target.value)}
            className="bg-white border border-slate-200 text-slate-700 text-[13px] rounded-md px-3 py-1.5 focus:outline-none focus:border-orange-500 shadow-sm"
          >
            <option value="all">All Locations</option>
            <option value="loc-blr">Bangalore DC</option>
            <option value="loc-vel">Vellore Store</option>
            <option value="loc-maa">Chennai Warehouse</option>
            <option value="loc-hyd">Hyderabad DC</option>
            <option value="loc-cbe">Coimbatore Store</option>
            <option value="loc-pny">Pondicherry Store</option>
          </select>

          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="bg-white border border-slate-200 text-slate-700 text-[13px] rounded-md px-3 py-1.5 focus:outline-none focus:border-orange-500 shadow-sm"
          >
            <option value="all">All Categories</option>
            <option value="Dairy">Dairy</option>
            <option value="Bakery">Bakery</option>
            <option value="Produce">Produce</option>
            <option value="Grains">Grains</option>
          </select>
          
          <button className="flex items-center gap-1.5 text-[13px] border border-slate-200 bg-slate-50 rounded-md px-3 py-1.5 shadow-sm text-slate-700 hover:bg-slate-100 font-medium">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="surface-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium whitespace-nowrap">
              <tr>
                <th className="px-5 py-3">SKU / Batch ID</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Quantity</th>
                <th className="px-5 py-3">Demand/Day</th>
                <th className="px-5 py-3">Days of Supply</th>
                <th className="px-5 py-3">Shelf Life Left</th>
                <th className="px-5 py-3">Wastage Risk</th>
                <th className="px-5 py-3">Stockout Risk</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">AI Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={10} className="p-10 text-center text-slate-400">
                    Loading inventory data...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-10 text-center text-slate-500">
                    No items match your criteria.
                  </td>
                </tr>
              ) : (
                items.map(item => {
                  const isCritical = item.status === 'CRITICAL';
                  const isAtRisk = item.status === 'AT_RISK';

                  return (
                    <tr
                      key={item.id}
                      onClick={() => openBatchPassport(item.batchId)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      {/* SKU & Batch */}
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900 group-hover:text-orange-600 transition-colors">
                          {item.sku}
                        </div>
                        <div className="text-[12px] text-slate-500">#{item.batchId} • {item.category}</div>
                      </td>

                      {/* Location */}
                      <td className="px-5 py-3.5 text-slate-700">
                        {item.locationName}
                        {item.staleData && dataUncertaintyActive && (
                          <span className="text-[10px] block text-orange-500 font-bold mt-0.5">⚠ Stale Data</span>
                        )}
                      </td>

                      {/* Qty */}
                      <td className="px-5 py-3.5 font-medium text-slate-900">
                        {item.quantity.toLocaleString()} {item.unit}
                      </td>

                      {/* Daily Demand */}
                      <td className="px-5 py-3.5 text-slate-600">
                        {item.demandPerDay}/d
                      </td>

                      {/* DOS */}
                      <td className={`px-5 py-3.5 font-medium ${item.daysOfSupply < 1 ? 'text-rose-600' : 'text-slate-700'}`}>
                        {item.daysOfSupply}d
                      </td>

                      {/* Shelf Life */}
                      <td className="px-5 py-3.5">
                        <span className={`font-medium ${item.shelfLifeHours < 24 ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {item.shelfLifeHours}h
                        </span>
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                          <div
                            className={`h-full ${item.shelfLifeHours < 24 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                            style={{ width: `${Math.min(100, (item.shelfLifeHours / 72) * 100)}%` }}
                          ></div>
                        </div>
                      </td>

                      {/* Wastage Risk */}
                      <td className={`px-5 py-3.5 font-medium ${item.wastageRisk > 70 ? 'text-rose-600' : 'text-slate-600'}`}>
                        {item.wastageRisk}%
                      </td>

                      {/* Stockout Risk */}
                      <td className={`px-5 py-3.5 font-medium ${item.stockoutRisk > 70 ? 'text-rose-600' : 'text-slate-600'}`}>
                        {item.stockoutRisk}%
                      </td>

                      {/* Status */}
                      <td className="px-5 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                          isCritical
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : isAtRisk
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}>
                          {item.status.replace('_', ' ')}
                        </span>
                      </td>

                      {/* Recommended Action */}
                      <td className="px-5 py-3.5">
                        <span className="text-[12px] text-orange-600 font-semibold flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5" />
                          {item.recommendedAction}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
