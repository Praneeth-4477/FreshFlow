'use client';

import React from 'react';
import { ComposableMap, Geographies, Geography, Marker, Line, ZoomableGroup } from 'react-simple-maps';
import { Truck, MapPin } from 'lucide-react';

interface TrackingModalMapProps {
  source: string;
  destination: string;
  status: string;
  progressPercent: number; // 0 to 1
}

const CITY_COORDS: Record<string, [number, number]> = {
  'Bangalore Distribution Center': [77.5946, 12.9716],
  'Vellore Store': [79.1325, 12.9165],
  'Hyderabad Distribution Center': [78.4867, 17.3850],
  'Coimbatore Store': [76.9558, 11.0168],
  'Chennai Central Warehouse': [80.2707, 13.0827],
  'Pondicherry Store': [79.8083, 11.9416],
};

const GEO_URL = '/india-states.json';

export default function TrackingModalMap({ source, destination, status, progressPercent }: TrackingModalMapProps) {
  const defaultCoord: [number, number] = [77.5946, 12.9716]; // Bangalore
  const srcCoord = CITY_COORDS[source] || defaultCoord;
  const dstCoord = CITY_COORDS[destination] || [srcCoord[0] + 0.5, srcCoord[1] + 0.5];

  // Calculate live current position of truck statically for this view
  const currentCoord: [number, number] = [
    srcCoord[0] + (dstCoord[0] - srcCoord[0]) * progressPercent,
    srcCoord[1] + (dstCoord[1] - srcCoord[1]) * progressPercent,
  ];

  // Determine styles
  let lineColor = '#10b981'; // Emerald
  let truckStrokeColor = '#047857';
  let dotColor = '#10b981';

  if (status === 'RISKY') {
    lineColor = '#f59e0b'; // Amber
    truckStrokeColor = '#b45309';
    dotColor = '#f59e0b';
  } else if (status === 'INFEASIBLE') {
    lineColor = '#e11d48'; // Rose
    truckStrokeColor = '#be123c';
    dotColor = '#e11d48';
  }

  const centerLon = (srcCoord[0] + dstCoord[0]) / 2;
  const centerLat = (srcCoord[1] + dstCoord[1]) / 2;

  // The modal map is larger, so we provide an interactive ZoomableGroup
  return (
    <div className="relative w-full h-full bg-[#f8fafc] overflow-hidden">
      <ComposableMap 
        projection="geoMercator" 
        projectionConfig={{ scale: 6500 }}
        className="w-full h-full"
      >
         <ZoomableGroup center={[centerLon, centerLat]} zoom={1.5} maxZoom={10}>
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography 
                  key={geo.rsmKey} 
                  geography={geo} 
                  fill="#e2e8f0" 
                  stroke="#cbd5e1"
                  strokeWidth={0.3}
                  style={{
                    default: { outline: "none" },
                    hover: { fill: "#cbd5e1", outline: "none" },
                    pressed: { outline: "none" },
                  }}
                />
              ))
            }
          </Geographies>

          {/* Distance Traveled (Solid Line) */}
          <Line
            from={srcCoord}
            to={currentCoord}
            stroke={lineColor}
            strokeWidth={4}
            strokeLinecap="round"
          />

          {/* Distance Remaining (Dashed Line) */}
          <Line
            from={currentCoord}
            to={dstCoord}
            stroke={status === 'INFEASIBLE' ? '#fda4af' : '#94a3b8'}
            strokeWidth={3}
            strokeDasharray="4 8"
            strokeLinecap="round"
          />

          {/* Origin Marker */}
          <Marker coordinates={srcCoord}>
            <circle r={4} fill={dotColor} stroke="#fff" strokeWidth={2.5} />
            <text textAnchor="middle" y={15} style={{ fontFamily: "system-ui", fill: "#475569", fontSize: "8px", fontWeight: "bold" }}>
              {source.split(' ')[0]} {/* Short name */}
            </text>
          </Marker>

          {/* Destination Marker */}
          <Marker coordinates={dstCoord}>
            <circle r={4} fill="#0f172a" stroke="#fff" strokeWidth={2.5} />
            <text textAnchor="middle" y={15} style={{ fontFamily: "system-ui", fill: "#475569", fontSize: "8px", fontWeight: "bold" }}>
               {destination.split(' ')[0]}
            </text>
          </Marker>

          {/* Fixed Position Truck Marker */}
          <Marker coordinates={currentCoord}>
             <g transform="translate(-16, -16) scale(1.3)">
                <rect width="24" height="24" rx="6" fill="white" stroke={truckStrokeColor} strokeWidth="2" style={{ filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.1))' }} />
                <g transform="translate(4,4)">
                   <Truck className="w-4 h-4 text-slate-900" />
                </g>
             </g>
          </Marker>
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}
