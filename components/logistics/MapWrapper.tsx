'use client';

import dynamic from 'next/dynamic';

const LiveRouteMap = dynamic(
  () => import('./LiveRouteMap'),
  { 
    ssr: false, 
    loading: () => (
      <div className="w-full h-full bg-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-2 text-slate-400 text-[11px] font-bold uppercase tracking-wider">
          <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin"></div>
          Loading Vector Topology...
        </div>
      </div>
    )
  }
);

interface MapWrapperProps {
  source: string;
  destination: string;
  status: string;
}

export default function MapWrapper(props: MapWrapperProps) {
  return <LiveRouteMap {...props} />;
}
