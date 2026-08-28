'use client';

import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, X } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { updateDecisionStatus } from '@/lib/api/decisionService';
import { RequirePermission } from '@/components/security/RequirePermission';

export const ApprovalModal: React.FC = () => {
  const { approvalModalDecision, closeApprovalModal } = useApp();
  const [approvedState, setApprovedState] = useState(false);

  if (!approvalModalDecision) return null;

  const handleApprove = async () => {
    await updateDecisionStatus(approvalModalDecision.id, 'APPROVED');
    setApprovedState(true);
    setTimeout(() => {
      setApprovedState(false);
      closeApprovalModal();
    }, 1800);
  };

  const handleReject = async () => {
    await updateDecisionStatus(approvalModalDecision.id, 'REJECTED');
    closeApprovalModal();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-slate-900 tracking-tight">
                Action Requires Approval
              </h2>
              <p className="text-[13px] text-slate-500 mt-0.5">
                Human-in-the-Loop Enterprise Safeguard Threshold Exceeded
              </p>
            </div>
          </div>

          <button
            onClick={closeApprovalModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {approvedState ? (
          <div className="py-10 text-center space-y-3 animate-in fade-in">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-[15px] font-bold text-emerald-700">
              ✓ Action Approved & Dispatched
            </h3>
            <p className="text-[13px] text-slate-500">
              Logistics transit order created. Monitoring active route telemetry...
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-[13px]">
            {/* Primary Details Card */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between font-medium">
                <span className="text-slate-500">Action Type</span>
                <span className="text-orange-600 font-bold uppercase">{approvalModalDecision.action} {approvalModalDecision.quantity} UNITS</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">SKU</span>
                <span className="text-slate-900 font-bold">{approvalModalDecision.sku}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Route Vector</span>
                <span className="text-slate-700 font-bold">{approvalModalDecision.sourceLocation} → {approvalModalDecision.destinationLocation}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Inventory Value</span>
                <span className="text-emerald-700 font-bold">₹36,000</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Estimated Transport Cost</span>
                <span className="text-slate-900 font-bold">₹4,200</span>
              </div>
            </div>

            {/* Governance Reason */}
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-800 leading-relaxed">
              <span className="font-bold text-amber-700 block mb-1 text-[11px] uppercase tracking-wider">Governance Trigger:</span>
              High-value inventory movement (₹36,000) exceeds auto-execution limit (₹25,000). Human commander sign-off required.
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={handleReject}
                className="px-4 py-2 rounded-md bg-white border border-slate-200 text-rose-600 hover:bg-rose-50 hover:border-rose-200 font-medium shadow-sm transition-colors"
              >
                Reject
              </button>
              
              <RequirePermission 
                permission="decision:approve" 
                fallback={
                  <button disabled className="px-5 py-2 rounded-md bg-slate-300 text-slate-500 font-semibold shadow-sm cursor-not-allowed">
                    Permission Denied
                  </button>
                }
              >
                <button
                  onClick={handleApprove}
                  className="px-5 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white font-semibold shadow-sm transition-colors"
                >
                  Approve Action
                </button>
              </RequirePermission>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
