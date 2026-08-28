'use client';

import React, { useState, useEffect } from 'react';
import { Search, Bell, Flame, Settings, Moon, Github, User } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';

export const Header: React.FC = () => {
  const { systemStatusMessage, setChaosModalOpen, activeDisruption } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Left side: Context/Search */}
      <div className="flex items-center gap-4 flex-1">
         <div className="flex items-center gap-2 p-1.5 rounded-md hover:bg-slate-100 cursor-pointer">
           <svg
             xmlns="http://www.w3.org/.svg"
             width="16"
             height="16"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             strokeWidth="2"
             strokeLinecap="round"
             strokeLinejoin="round"
             className="text-slate-600"
           >
             <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
           </svg>
         </div>
         <div className="relative w-[280px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ⌘J"
            className="w-full bg-transparent border-none outline-none pl-9 pr-3 text-[13px] text-slate-700 placeholder-slate-400 focus:ring-0"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Stress Test */}
        <button
          onClick={() => setChaosModalOpen(true)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-[11px] font-semibold transition-colors shadow-sm ${
            activeDisruption
              ? 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Flame className={`w-3.5 h-3.5 ${activeDisruption ? 'text-rose-500' : 'text-slate-400'}`} />
          <span>{activeDisruption ? `STRESSING: ${activeDisruption}` : 'TEST'}</span>
        </button>

        <div className="h-4 w-px bg-slate-200 mx-1"></div>

        {/* Action Icons exactly like reference */}
        <div className="flex items-center gap-1">
          <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <Settings className="w-[18px] h-[18px]" />
          </button>
          <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <Moon className="w-[18px] h-[18px]" />
          </button>
          <button className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <Github className="w-[18px] h-[18px]" />
          </button>
        </div>

        {/* User Profile avatar */}
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold border border-slate-300 ml-2 overflow-hidden cursor-pointer">
          <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=f8fafc" alt="avatar" />
        </div>
      </div>
    </header>
  );
};
