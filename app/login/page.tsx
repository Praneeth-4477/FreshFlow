'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { Activity, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';

const DEMO_USERS = {
  'admin@freshflow.ai': {
    id: 'usr_sys_1',
    email: 'admin@freshflow.ai',
    username: 'System Admin',
    roles: ['SYSTEM_ADMIN'],
    permissions: ['*']
  },
  'commander@freshflow.ai': {
    id: 'usr_cmd_2',
    email: 'commander@freshflow.ai',
    username: 'Supply Cmdr',
    roles: ['SUPPLY_COMMANDER'],
    permissions: ['decision:approve', 'inventory:write', 'logistics:reroute']
  },
  'viewer@freshflow.ai': {
    id: 'usr_vw_3',
    email: 'viewer@freshflow.ai',
    username: 'Analyst',
    roles: ['VIEWER'],
    permissions: ['inventory:read', 'decision:read']
  }
};

export default function LoginPage() {
  const [email, setEmail] = useState('admin@freshflow.ai');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const { login } = useAuth();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsAuthenticating(true);

    // Simulate network delay
    setTimeout(() => {
      const userProfile = DEMO_USERS[email as keyof typeof DEMO_USERS];

      if (userProfile && password === 'admin123') {
        const fakeJwt = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy_payload_${userProfile.id}.signature`;
        login(fakeJwt, userProfile);
      } else {
        setError('Invalid credentials. Use a demo account (e.g. admin@freshflow.ai / admin123)');
        setIsAuthenticating(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[400px]">
        {/* Logo/Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-lg mb-4">
            <span className="font-bold text-xl font-mono">F</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">FreshFlow OS</h1>
          <p className="text-sm text-slate-500 mt-1">Enterprise Supply Chain Auth</p>
        </div>

        {/* Login Card */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-xs font-semibold text-center">
                {error}
              </div>
            )}
            
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-slate-700 block">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[14px] text-slate-900 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-slate-700 block">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[14px] text-slate-900 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-[14px] font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isAuthenticating ? (
                <>
                  <Activity className="w-4 h-4 animate-spin text-slate-300" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In to Command Center
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
