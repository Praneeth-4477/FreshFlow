import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/context/AppContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { DemoWalkthrough } from '@/components/modals/DemoWalkthrough';
import { ChaosModal } from '@/components/modals/ChaosModal';
import { BatchPassportModal } from '@/components/inventory/BatchPassportModal';
import { DecisionDrawer } from '@/components/decisions/DecisionDrawer';
import { ApprovalModal } from '@/components/decisions/ApprovalModal';
import { AuthProvider } from '@/lib/context/AuthContext';
import { ClientLayoutWrapper } from '@/components/layout/ClientLayoutWrapper';

export const metadata: Metadata = {
  title: 'FreshFlow AI | Autonomous Food Supply Chain Command Center',
  description: 'AI-powered Food Freshness & Perishable Inventory Optimization Agent',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen flex antialiased selection:bg-orange-500 selection:text-white">
        <AuthProvider>
          <AppProvider>
            <ClientLayoutWrapper>
              {children}
            </ClientLayoutWrapper>
          </AppProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
