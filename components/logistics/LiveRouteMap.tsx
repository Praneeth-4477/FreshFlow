'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { ComposableMap, Geographies, Geography, Marker, Line, ZoomableGroup } from 'react-simple-maps';
import { Truck, MapPin } from 'lucide-react';

interface LiveRouteMapProps {
  source: string;
  destination: string;
  status: string;
}

// Coordinates [longitude, latitude]
const CITY_COORDS: Record<string, [number, number]> = {
  'Bangalore Distribution Center': [77.5946, 12.9716],
  'Vellore Store': [79.1325, 12.9165],
  'Hyderabad Distribution Center': [78.4867, 17.3850],
  'Coimbatore Store': [76.9558, 11.0168],
  'Chennai Central Warehouse': [80.2707, 13.0827],
  'Pondicherry Store': [79.8083, 11.9416],
};

const GEO_URL = 'https://raw.githubusercontent.com/deldersveld/topojson/master/countries/india/india-states.json';

export default function LiveRouteMap({ source, destination, status }: LiveRouteMapProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Start animation loop to simulate moving truck
    let animationFrame: number;
    let currentProgress = 0;
    
    // Different speed simulation based on status
    const speed = status === 'INFEASIBLE' ? 0.0003 : 0.001;

    const animate = () => {
      currentProgress += speed;
      if (currentProgress > 1) currentProgress = 0; // loop back for demo
      setProgress(currentProgress);
      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, [status]);

  const defaultCoord: [number, number] = [77.5946, 12.9716]; // Bangalore fallback
  const srcCoord = CITY_COORDS[source] || defaultCoord;
  const dstCoord = CITY_COORDS[destination] || [srcCoord[0] + 1, srcCoord[1] + 1];

  // Calculate live current position of truck
  const currentCoord: [number, number] = [
    srcCoord[0] + (dstCoord[0] - srcCoord[0]) * progress,
    srcCoord[1] + (dstCoord[1] - srcCoord[1]) * progress,
  ];

  // Determine styles
  let lineColor = '#10b981'; // Emerald
  let truckColorClass = 'text-emerald-600 bg-emerald-50 border-emerald-300';
  let dotColor = '#10b981';

  if (status === 'RISKY') {
    lineColor = '#f59e0b'; // Amber
    truckColorClass = 'text-amber-600 bg-amber-50 border-amber-300';
    dotColor = '#f59e0b';
  } else if (status === 'INFEASIBLE') {
    lineColor = '#e11d48'; // Rose
    truckColorClass = 'text-rose-600 bg-rose-50 border-rose-300';
    dotColor = '#e11d48';
  }

  // Calculate bounding box center to focus camera
  const centerLon = (srcCoord[0] + dstCoord[0]) / 2;
  const centerLat = (srcCoord[1] + dstCoord[1]) / 2;

  return (
    <div className="relative w-full h-full bg-[#f8fafc] overflow-hidden rounded-lg">
      <ComposableMap 
        projection="geoMercator" 
        projectionConfig={{ scale: 3500 }}
        className="w-full h-full"
      >
        <ZoomableGroup center={[centerLon, centerLat]} zoom={1.3}>
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography 
                  key={geo.rsmKey} 
                  geography={geo} 
                  fill="#e2e8f0" 
                  stroke="#cbd5e1"
                  strokeWidth={0.5}
                  style={{
                    default: { outline: "none" },
                    hover: { fill: "#cbd5e1", outline: "none" },
                    pressed: { outline: "none" },
                  }}
                />
              ))
            }
          </Geographies>

          {/* Solid line (Progress made) */}
          <Line
            from={srcCoord}
            to={currentCoord}
            stroke={lineColor}
            strokeWidth={4}
            strokeLinecap="round"
          />

          {/* Dashed line (Remaining distance) */}
          <Line
            from={currentCoord}
            to={dstCoord}
            stroke={status === 'INFEASIBLE' ? '#fda4af' : '#94a3b8'}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray="4 6"
          />

          {/* Origin Marker */}
          <Marker coordinates={srcCoord}>
            <circle r={3} fill={dotColor} stroke="#fff" strokeWidth={2} />
          </Marker>

          {/* Destination Marker */}
          <Marker coordinates={dstCoord}>
            <circle r={3} fill="#0f172a" stroke="#fff" strokeWidth={2} />
          </Marker>

          {/* Animated Truck */}
          <Marker coordinates={currentCoord}>
            <g transform="translate(-12, -12)">
              <rect width="24" height="24" rx="6" fill="white" stroke={lineColor} strokeWidth="1.5" />
              <g transform="translate(4,4)">
                 <Truck className="w-4 h-4 text-slate-800" />
              </g>
            </g>
          </Marker>

        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}
