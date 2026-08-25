'use client';

import React, { useEffect, useRef } from 'react';
import { DeliveryOrder, DriverLiveState, WarehouseHub } from '@/lib/types';

interface MapplsMapViewProps {
  hub: WarehouseHub;
  stops: DeliveryOrder[];
  routePolyline?: [number, number][];
  driverState?: DriverLiveState;
  selectedStopId?: string | null;
  onSelectStop?: (stop: DeliveryOrder) => void;
}

export default function MapplsMapView({
  hub,
  stops,
  routePolyline = [],
  driverState,
  selectedStopId,
  onSelectStop,
}: MapplsMapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const polylineRef = useRef<any>(null);
  const driverMarkerRef = useRef<any>(null);

  useEffect(() => {
    // Only run on client-side
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    let L: any;
    try {
      L = require('leaflet');
    } catch (e) {
      console.warn('Leaflet not loaded yet');
      return;
    }

    // Initialize Map if not already created
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [hub.latitude, hub.longitude],
        zoom: 13,
        zoomControl: false,
      });

      // Add dark tile layer (CartoDB Dark Matter / OSM)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a> | Mappls Advanced Maps',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      // Add Zoom Control to top right
      L.control.zoom({ position: 'topright' }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear previous stop markers
    Object.values(markersRef.current).forEach((marker: any) => marker.remove());
    markersRef.current = {};

    // 1. Add Warehouse Hub Marker
    const hubIcon = L.divIcon({
      className: 'custom-hub-icon',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="absolute w-8 h-8 rounded-full bg-indigo-500/30 animate-ping"></div>
          <div class="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-700 to-indigo-500 border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-xs">
            🏢
          </div>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const hubMarker = L.marker([hub.latitude, hub.longitude], { icon: hubIcon })
      .addTo(map)
      .bindPopup(`
        <div class="p-2 min-w-[200px] text-xs">
          <div class="flex items-center gap-1.5 font-bold text-indigo-400 text-sm mb-1">
            <span>🏢</span> <span>${hub.name}</span>
          </div>
          <p class="text-slate-300 mb-1.5">${hub.address}</p>
          <div class="flex items-center justify-between text-[10px] text-slate-400 bg-slate-800/80 p-1.5 rounded">
            <span>eLoc Pin: <strong class="text-indigo-300">${hub.eLoc}</strong></span>
            <span>Origin Hub</span>
          </div>
        </div>
      `);
    markersRef.current['hub'] = hubMarker;

    // 2. Add Delivery Stop Markers
    stops.forEach((stop, index) => {
      const isDelivered = stop.status === 'DELIVERED';
      const isFailed = stop.status === 'FAILED';
      const isInTransit = stop.status === 'IN_TRANSIT';
      const isHighRisk = stop.riskAnalysis?.riskCategory === 'CRITICAL' || stop.riskAnalysis?.riskCategory === 'HIGH';
      const isSelected = selectedStopId === stop.id;

      // Color coding logic
      let bgColor = 'from-amber-500 to-orange-600'; // Default pending
      let ringColor = 'border-amber-300';
      let statusBadge = 'Pending';
      let badgeBg = 'bg-amber-500/20 text-amber-300 border-amber-500/30';

      if (isDelivered) {
        bgColor = 'from-emerald-600 to-teal-500';
        ringColor = 'border-emerald-300';
        statusBadge = 'Delivered';
        badgeBg = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      } else if (isFailed) {
        bgColor = 'from-red-600 to-rose-600';
        ringColor = 'border-rose-300';
        statusBadge = 'Failed / NDR';
        badgeBg = 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      } else if (isInTransit) {
        bgColor = 'from-blue-600 to-cyan-500';
        ringColor = 'border-cyan-300';
        statusBadge = 'In-Transit';
        badgeBg = 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      } else if (isHighRisk) {
        bgColor = 'from-rose-500 to-amber-600';
        ringColor = 'border-rose-400';
        statusBadge = 'High Risk';
        badgeBg = 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      }

      const seqNumber = stop.sequenceIndex || index + 1;

      const stopIcon = L.divIcon({
        className: 'custom-stop-icon',
        html: `
          <div class="relative flex items-center justify-center cursor-pointer transition-transform hover:scale-125 ${isSelected ? 'scale-125' : ''}">
            ${isInTransit ? '<div class="absolute w-8 h-8 rounded-full bg-cyan-400/40 animate-ping"></div>' : ''}
            <div class="w-6 h-6 rounded-full bg-gradient-to-tr ${bgColor} border-2 ${ringColor} shadow-md flex items-center justify-center text-white font-bold text-[11px]">
              ${isDelivered ? '✓' : isFailed ? '✕' : seqNumber}
            </div>
            ${isHighRisk && !isDelivered ? '<div class="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white"></div>' : ''}
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([stop.latitude, stop.longitude], { icon: stopIcon })
        .addTo(map)
        .bindPopup(`
          <div class="p-2 min-w-[220px] text-xs">
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="font-bold text-slate-100 text-sm">Stop #${seqNumber}: ${stop.customerName}</span>
              <span class="px-1.5 py-0.5 rounded text-[10px] border ${badgeBg} font-semibold">${statusBadge}</span>
            </div>
            <p class="text-slate-300 mb-2 leading-relaxed">${stop.rawAddress}</p>
            <div class="bg-slate-800/90 rounded p-1.5 space-y-1 mb-2">
              <div class="flex items-center justify-between text-[11px]">
                <span class="text-slate-400">Mappls eLoc:</span>
                <span class="text-emerald-400 font-mono font-bold">${stop.riskAnalysis?.eLoc || 'MMI901'}</span>
              </div>
              <div class="flex items-center justify-between text-[11px]">
                <span class="text-slate-400">Match Level:</span>
                <span class="text-cyan-300 font-medium">${stop.riskAnalysis?.matchLevel || 'STREET'}</span>
              </div>
              <div class="flex items-center justify-between text-[11px]">
                <span class="text-slate-400">Failure Risk:</span>
                <span class="font-bold ${stop.riskAnalysis?.riskScore > 50 ? 'text-rose-400' : 'text-emerald-400'}">
                  ${stop.riskAnalysis?.riskScore || 0}%
                </span>
              </div>
            </div>
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>📞 ${stop.customerPhone}</span>
              <span>⚖️ ${stop.packageWeightKg} kg</span>
            </div>
          </div>
        `);

      marker.on('click', () => {
        if (onSelectStop) onSelectStop(stop);
      });

      markersRef.current[stop.id] = marker;
    });

    // 3. Render Route Polyline
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    if (routePolyline && routePolyline.length > 1) {
      // Background glow polyline
      const glowLine = L.polyline(routePolyline, {
        color: '#06b6d4',
        weight: 6,
        opacity: 0.3,
        lineCap: 'round',
      }).addTo(map);

      // Main active polyline
      const activeLine = L.polyline(routePolyline, {
        color: '#10b981',
        weight: 3.5,
        opacity: 0.9,
        dashArray: '8, 8',
        lineCap: 'round',
      }).addTo(map);

      polylineRef.current = L.featureGroup([glowLine, activeLine]);

      // Fit bounds to polyline
      map.fitBounds(glowLine.getBounds(), { padding: [40, 40] });
    }

    // 4. Render Live Driver Marker
    if (driverMarkerRef.current) {
      driverMarkerRef.current.remove();
      driverMarkerRef.current = null;
    }

    if (driverState && driverState.currentLocation) {
      const driverIcon = L.divIcon({
        className: 'custom-driver-icon',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-10 h-10 rounded-full bg-emerald-400/40 animate-ping"></div>
            <div class="w-8 h-8 rounded-full bg-slate-950 border-2 border-emerald-400 shadow-xl flex items-center justify-center text-sm transform">
              🛵
            </div>
            <div class="absolute -bottom-4 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[9px] font-bold px-1 rounded whitespace-nowrap">
              ${driverState.speedKmh} km/h
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      driverMarkerRef.current = L.marker(driverState.currentLocation, { icon: driverIcon, zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup(`
          <div class="p-2 min-w-[180px] text-xs">
            <div class="font-bold text-emerald-400 text-sm mb-1 flex items-center gap-1">
              <span>🛵</span> <span>${driverState.driverName}</span>
            </div>
            <div class="text-slate-300 space-y-1">
              <div>Status: <strong class="text-emerald-300">${driverState.status}</strong></div>
              <div>Current Speed: <strong>${driverState.speedKmh} km/h</strong></div>
              <div>Battery: <strong>${driverState.batteryLevel}%</strong></div>
              <div>Progress: <strong>${driverState.completedStopsCount} / ${driverState.completedStopsCount + driverState.remainingStopsCount} Stops</strong></div>
            </div>
          </div>
        `);
    }
  }, [hub, stops, routePolyline, driverState, selectedStopId]);

  return (
    <div className="relative w-full h-full min-h-[420px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950">
      <div ref={mapContainerRef} className="w-full h-full min-h-[420px] z-0" />

      {/* Floating Map Legend */}
      <div className="absolute bottom-4 left-4 z-[400] glass-panel px-3 py-2 rounded-xl text-[11px] flex flex-wrap items-center gap-3 shadow-lg border border-slate-700/60">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
          <span className="text-slate-300">Hub</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span className="text-slate-300">Delivered</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse"></span>
          <span className="text-slate-300">In-Transit</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          <span className="text-slate-300">Pending</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
          <span className="text-slate-300">High Risk / NDR</span>
        </div>
      </div>
    </div>
  );
}
