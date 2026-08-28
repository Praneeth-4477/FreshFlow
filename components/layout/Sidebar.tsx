'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Boxes,
  BrainCircuit,
  FlaskConical,
  Truck,
  TrendingDown,
  Bot,
  Bell,
  ShieldCheck,
  Settings,
  Sparkles,
  Search,
  Plus,
  Activity,
  LogOut
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { useAuth } from '@/lib/context/AuthContext';
import { RequirePermission } from '@/components/security/RequirePermission';

const NAV_GROUPS = [
  {
    title: 'Dashboards',
    items: [
      { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Scenario Engine', href: '/simulator', icon: FlaskConical },
    ]
  },
  {
    title: 'Operations',
    items: [
      { label: 'Inventory', href: '/inventory', icon: Boxes },
      { label: 'Logistics', href: '/logistics', icon: Truck },
    ]
  },
  {
    title: 'Intelligence',
    items: [
      { label: 'AI Decisions', href: '/decisions', icon: BrainCircuit, badge: '12' },
      { label: 'Dynamic Pricing', href: '/pricing', icon: TrendingDown },
      { label: 'Agent Network', href: '/agents', icon: Bot },
    ]
  },
  {
    title: 'Misc',
    items: [
      { label: 'Alerts', href: '/alerts', icon: Bell, badge: '1', badgeType: 'error' },
      { label: 'Impact', href: '/impact', icon: ShieldCheck },
      { label: 'Settings', href: '/settings', icon: Settings },
    ]
  }
];

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { startDemo } = useApp();
  const { user, logout } = useAuth(); // New auth context

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0 z-40 select-none">
      
      {/* Brand Header */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-md bg-orange-500 flex items-center justify-center text-white shadow-sm">
            <span className="font-bold text-xs font-mono">F</span>
          </div>
          <h1 className="font-bold text-[15px] text-slate-900 tracking-tight">
            FreshFlow App
          </h1>
        </div>
        
        {/* Action Button: Trigger Test */}
        <RequirePermission permission="chaos:inject">
          <button
            onClick={startDemo}
            className="w-full flex items-center justify-between py-2 px-3 rounded-md bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm transition-colors mt-2"
          >
            <div className="flex items-center gap-2 font-semibold text-[13px]">
              <Activity className="w-4 h-4 text-slate-500" />
              Launch Test Profile
            </div>
          </button>
        </RequirePermission>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-4 pt-2">
        {NAV_GROUPS.map((group, idx) => (
          <div key={idx}>
            <div className="text-[11px] font-medium text-slate-500 mb-1 px-3">
              {group.title}
            </div>
            <div className="space-y-0.5">
              {group.items.map(item => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between px-3 py-2 rounded-md text-[13.5px] font-medium transition-colors group ${
                      isActive
                        ? 'bg-orange-50/80 text-orange-600'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-orange-500' : 'text-slate-400 group-hover:text-slate-600'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        (item as any).badgeType === 'error' 
                          ? 'bg-rose-100 text-rose-600' 
                          : isActive ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      
      {/* Bottom Profile Preview */}
      <div className="p-4 border-t border-slate-200 m-2 rounded-lg bg-slate-50 border shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold border border-slate-300">
              {user?.username?.[0] || 'U'}
            </div>
            <div>
              <div className="text-[13px] font-semibold text-slate-900">{user?.username || 'Guest'}</div>
              <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                {user?.roles?.[0]?.replace('_', ' ') || 'UNAUTHORIZED'}
              </div>
            </div>
          </div>
          <button onClick={logout} className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-md transition-colors" title="Log Out">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
