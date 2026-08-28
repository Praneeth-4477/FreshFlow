'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { DemoWalkthrough } from '@/components/modals/DemoWalkthrough';
import { ChaosModal } from '@/components/modals/ChaosModal';
import { BatchPassportModal } from '@/components/inventory/BatchPassportModal';
import { DecisionDrawer } from '@/components/decisions/DecisionDrawer';
import { ApprovalModal } from '@/components/decisions/ApprovalModal';

export const ClientLayoutWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  if (isLoginPage) {
    return <main className="w-full flex-1">{children}</main>;
  }

  return (
    <div className="flex w-full min-h-screen">
      {/* Persistent Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <DemoWalkthrough />

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <ChaosModal />
      <BatchPassportModal />
      <DecisionDrawer />
      <ApprovalModal />
    </div>
  );
};
