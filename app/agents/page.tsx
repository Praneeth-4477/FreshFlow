'use client';

import React, { useEffect, useState } from 'react';
import { Bot, Cpu, Sparkles } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { AgentStatus, AgentActivity } from '@/lib/types';
import { getAgents, getAgentActivities } from '@/lib/api/agentService';

export default function AgentsPage() {
  const { refreshTrigger } = useApp();
  const [agents, setAgents] = useState<AgentStatus[]>([]);
  const [activities, setActivities] = useState<AgentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAgents(), getAgentActivities()])
      .then(([ag, act]) => {
        setAgents(ag);
        setActivities(act);
      })
      .finally(() => setLoading(false));
  }, [refreshTrigger]);

  const masterAgent = agents.find(a => a.id === 'agent-master') || agents[0];
  const subAgents = agents.filter(a => a.id !== 'agent-master');

  return (
    <div className="max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-300 p-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-[20px] font-semibold text-slate-900 tracking-tight flex items-center gap-2">
            <Bot className="w-5 h-5 text-slate-500" />
            Agent Orchestration
          </h1>
          <p className="text-[13px] text-slate-500 mt-1">
            Specialized AI sub-agents communicating & negotiating supply decisions in real-time.
          </p>
        </div>

        <div className="surface-card rounded-md px-4 py-2 text-center shadow-sm">
          <div className="text-[11px] text-slate-500 font-medium">System Topology</div>
          <div className="text-orange-700 font-bold text-sm mt-0.5">Hierarchical</div>
        </div>
      </div>

      {/* MASTER ORCHESTRATOR NODE & SUB-AGENT GRAPH */}
      <div className="surface-card p-6 rounded-xl border border-slate-200 relative overflow-hidden bg-slate-50/50">
        <div className="text-center max-w-md mx-auto mb-8 space-y-2 relative z-10">
          {masterAgent && (
            <div className="inline-block bg-white border-2 border-orange-400 p-4 rounded-xl shadow-md">
              <div className="flex items-center justify-center gap-2 mb-1.5">
                <Cpu className="w-5 h-5 text-orange-500" />
                <h3 className="text-[14px] font-bold text-slate-900 uppercase tracking-wider">{masterAgent.name}</h3>
              </div>
              <span className="text-[10px] font-bold bg-orange-100 text-orange-800 px-3 py-1 rounded-full uppercase tracking-widest border border-orange-200">
                MASTER ORCHESTRATOR • {masterAgent.confidence}% CONFIDENCE
              </span>
              <p className="text-[12px] text-slate-600 mt-3 font-medium">{masterAgent.currentTask}</p>
            </div>
          )}
          <div className="w-0.5 h-10 bg-slate-300 mx-auto my-2"></div>
        </div>

        {/* Sub-agents Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
          {subAgents.map(ag => {
            const isActive = ag.status === 'ACTIVE';
            const isEvaluating = ag.status === 'EVALUATING';

            return (
              <div
                key={ag.id}
                className={`p-4 rounded-xl border transition-all space-y-3 bg-white shadow-sm ${
                  isEvaluating
                    ? 'border-orange-300 shadow-orange-100/50'
                    : isActive
                    ? 'border-slate-200 hover:border-orange-300'
                    : 'border-slate-200 opacity-70'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-[13px] uppercase tracking-wider">{ag.name}</h4>
                    <span className="text-[11px] text-slate-500 font-medium">{ag.role}</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                    isActive
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : isEvaluating
                      ? 'bg-orange-100 text-orange-800 border border-orange-200 animate-pulse'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    ● {ag.status}
                  </span>
                </div>

                <p className="text-[12px] text-slate-700 leading-relaxed font-medium">
                  "{ag.currentTask}"
                </p>

                <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 pt-3 border-t border-slate-100">
                  <span>Confidence: <strong className="text-slate-900">{ag.confidence}%</strong></span>
                  <span>Evaluated {ag.lastEvaluation}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AGENT ACTIVITY STREAM TICKER */}
      <div className="surface-card p-6 rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-[13px] font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-orange-500" />
            Live Multi-Agent Inter-Process Activity Stream
          </h3>
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Continuous Logging</span>
        </div>

        <div className="space-y-2.5 text-[12px] max-h-80 overflow-y-auto pr-2">
          {activities.map(act => (
            <div key={act.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200 gap-2 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-medium text-slate-500 shrink-0 min-w-[60px]">{act.timestamp}</span>
                <span className="text-orange-700 font-bold shrink-0">{act.agentName}:</span>
                <span className="text-slate-700 font-medium">{act.message}</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-wider font-bold shrink-0 self-start sm:self-auto ${
                act.type === 'action' ? 'bg-emerald-100 text-emerald-800' : act.type === 'info' ? 'bg-slate-200 text-slate-700' : 'bg-amber-100 text-amber-800'
              }`}>
                {act.type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
