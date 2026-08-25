'use client';

import React, { useState, useEffect, useRef } from 'react';
import MapplsMapView from '@/components/map/MapplsMapView';
import MetricsBar from '@/components/dashboard/MetricsBar';
import OrderBatchTable from '@/components/dashboard/OrderBatchTable';
import DispatcherControls from '@/components/dashboard/DispatcherControls';
import DriverView from '@/components/driver/DriverView';
import { 
  DeliveryOrder, 
  DriverLiveState, 
  OptimizedRoutePlan, 
  PackagePriority, 
  WarehouseHub 
} from '@/lib/types';
import { 
  SAMPLE_BANGALORE_ORDERS, 
  SAMPLE_DELHI_ORDERS, 
  SAMPLE_HUBS 
} from '@/lib/sample-data';
import { calculateAddressRisk } from '@/lib/risk-engine';
import { mapplsClient } from '@/lib/mappls';
import { routeOptimizer } from '@/lib/optimizer';
import { 
  Smartphone, 
  Radio, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Zap, 
  ArrowRight,
  ShieldCheck,
  Send
} from 'lucide-react';

export default function DispatcherDashboard() {
  const [city, setCity] = useState<string>('Bangalore');
  const [hub, setHub] = useState<WarehouseHub>(SAMPLE_HUBS['Bangalore']);
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [optimizedPlan, setOptimizedPlan] = useState<OptimizedRoutePlan | null>(null);
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'MAP' | 'DRIVER_PREVIEW'>('MAP');

  // Live Driver Telemetry State
  const [driverState, setDriverState] = useState<DriverLiveState>({
    driverId: 'drv_101',
    driverName: 'Suresh Kumar',
    currentLocation: [12.9719, 77.6412],
    heading: 45,
    speedKmh: 24,
    currentStopIndex: 0,
    status: 'EN_ROUTE',
    batteryLevel: 88,
    completedStopsCount: 0,
    remainingStopsCount: 8,
  });

  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Toast / Live Alert System
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'alert' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'alert' | 'info' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4500);
  };

  // Initialize Sample Orders on Mount
  useEffect(() => {
    loadCityOrders(city);
  }, [city]);

  const loadCityOrders = async (targetCity: string) => {
    const rawList = targetCity === 'Delhi' ? SAMPLE_DELHI_ORDERS : SAMPLE_BANGALORE_ORDERS;
    const currentHub = SAMPLE_HUBS[targetCity] || SAMPLE_HUBS['Bangalore'];
    setHub(currentHub);

    // Populate Risk Analysis for each stop
    const processed: DeliveryOrder[] = rawList.map((ord, idx) => {
      const geo = {
        matchLevel: ord.rawAddress.includes('Flat') || ord.rawAddress.includes('Villa') || ord.rawAddress.includes('#') ? 'ROOFTOP' : ord.rawAddress.includes('Near') || ord.rawAddress.includes('Behind') ? 'POI' : 'LOCALITY',
        confidenceScore: ord.rawAddress.length > 30 ? 0.92 : 0.48,
        eLoc: `MMI${(idx + 1) * 111}`,
        latitude: ord.latitude,
        longitude: ord.longitude,
      };
      const risk = calculateAddressRisk(geo, ord.rawAddress);

      return {
        ...ord,
        riskAnalysis: risk,
        sequenceIndex: idx + 1,
      };
    });

    setOrders(processed);

    // Auto-run initial TSP Optimization
    runOptimization(currentHub, processed);
  };

  const runOptimization = async (currentHub: WarehouseHub, ordersList: DeliveryOrder[]) => {
    setIsOptimizing(true);
    try {
      const plan = await routeOptimizer.optimizeRoute(currentHub, ordersList, {
        driverId: 'drv_101',
        driverName: 'Suresh Kumar',
        driverPhone: '+91 98450 99881',
      });

      setOptimizedPlan(plan);
      setOrders(plan.orderedStops);
      setDriverState(prev => ({
        ...prev,
        currentLocation: [currentHub.latitude, currentHub.longitude],
        completedStopsCount: 0,
        remainingStopsCount: plan.orderedStops.length,
      }));

      showToast(`2-Opt Route Optimized! Saved ${plan.comparison.savings.distanceKm} km (${plan.comparison.savings.distancePercentage}%)`, 'success');
    } catch (err: any) {
      showToast('Optimization failed: ' + err.message, 'alert');
    } finally {
      setIsOptimizing(false);
    }
  };

  // CSV / Batch Upload Handler
  const handleUploadCsv = async (text: string) => {
    const lines = text.split('\n').filter(l => l.trim().length > 0);
    const newOrders: DeliveryOrder[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const geo = await mapplsClient.geocodeAddress(line, city);
      const risk = calculateAddressRisk(geo, line);

      newOrders.push({
        id: `ord_csv_${Date.now()}_${i}`,
        orderNumber: `BATCH-${100 + i}`,
        customerName: `Customer ${i + 1}`,
        customerPhone: '+91 98000 11000',
        rawAddress: line,
        city,
        pincode: '560001',
        latitude: geo.latitude || hub.latitude + (Math.random() - 0.5) * 0.05,
        longitude: geo.longitude || hub.longitude + (Math.random() - 0.5) * 0.05,
        packageWeightKg: 1.5,
        priority: 'NORMAL',
        status: 'PENDING',
        riskAnalysis: risk,
      });
    }

    setOrders(newOrders);
    runOptimization(hub, newOrders);
    showToast(`Successfully parsed and geocoded ${newOrders.length} address rows!`, 'success');
  };

  // Dynamic Mid-Day Delivery Insertion
  const handleDynamicInsert = async (newOrderData: {
    customerName: string;
    customerPhone: string;
    rawAddress: string;
    priority: PackagePriority;
  }) => {
    if (!optimizedPlan) return;

    setIsOptimizing(true);
    try {
      const completedIds = orders.filter(o => o.status === 'DELIVERED').map(o => o.id);
      const geo = await mapplsClient.geocodeAddress(newOrderData.rawAddress, city);
      const risk = calculateAddressRisk(geo, newOrderData.rawAddress);

      const urgentOrder: DeliveryOrder = {
        id: `ord_urg_${Date.now()}`,
        orderNumber: `URG-${Math.floor(1000 + Math.random() * 9000)}`,
        customerName: newOrderData.customerName,
        customerPhone: newOrderData.customerPhone,
        rawAddress: newOrderData.rawAddress,
        city,
        pincode: '560038',
        latitude: geo.latitude || driverState.currentLocation[0] + 0.008,
        longitude: geo.longitude || driverState.currentLocation[1] + 0.008,
        packageWeightKg: 1.0,
        priority: newOrderData.priority,
        status: 'PENDING',
        riskAnalysis: risk,
      };

      const updatedPlan = await routeOptimizer.dynamicInsertOrder(
        optimizedPlan,
        driverState.currentLocation,
        completedIds,
        urgentOrder
      );

      setOptimizedPlan(updatedPlan);
      setOrders(updatedPlan.orderedStops);
      showToast(`⚡ Urgent order "${urgentOrder.customerName}" dynamically inserted into active sequence!`, 'success');
    } catch (err: any) {
      showToast('Dynamic insertion failed: ' + err.message, 'alert');
    } finally {
      setIsOptimizing(false);
    }
  };

  // Automated Remediation Trigger (e.g. WhatsApp Bot Pin Prompt)
  const handleTriggerRemediation = (orderId: string, actionType: string) => {
    setOrders(prev =>
      prev.map(o => {
        if (o.id === orderId) {
          return {
            ...o,
            riskAnalysis: {
              ...o.riskAnalysis,
              remediation: {
                ...o.riskAnalysis.remediation,
                triggered: true,
                statusText: 'Remediation Active: WhatsApp Bot Pin Requested',
              },
            },
          };
        }
        return o;
      })
    );

    showToast(`🤖 Automated WhatsApp Pin Confirmation link dispatched for Stop #${orders.find(o => o.id === orderId)?.orderNumber}!`, 'info');
  };

  // Delivery Status Update Actions (Sync between driver & dispatcher)
  const handleMarkDelivered = (orderId: string) => {
    setOrders(prev =>
      prev.map(o => (o.id === orderId ? { ...o, status: 'DELIVERED', deliveredAt: new Date().toLocaleTimeString() } : o))
    );

    const completed = orders.filter(o => o.status === 'DELIVERED' || o.id === orderId).length;
    setDriverState(prev => ({
      ...prev,
      completedStopsCount: completed,
      remainingStopsCount: Math.max(0, orders.length - completed),
    }));

    showToast(`Stop marked Delivered! Driver progress: ${completed}/${orders.length}`, 'success');
  };

  const handleMarkFailed = (orderId: string, reason: string) => {
    setOrders(prev =>
      prev.map(o => (o.id === orderId ? { ...o, status: 'FAILED', failedReason: reason } : o))
    );
    showToast(`⚠️ Stop marked Failed (NDR: ${reason})`, 'alert');
  };

  // Real-Time Driver Simulation Timer
  const toggleSimulation = () => {
    setIsSimulating(prev => !prev);
  };

  const stepSimulation = () => {
    const nextPending = orders.find(o => o.status === 'PENDING' || o.status === 'IN_TRANSIT');
    if (!nextPending) {
      showToast('All stops have already been delivered or resolved!', 'info');
      setIsSimulating(false);
      return;
    }

    // Move driver marker to stop location
    setDriverState(prev => ({
      ...prev,
      currentLocation: [nextPending.latitude, nextPending.longitude],
      currentOrderId: nextPending.id,
      speedKmh: Math.floor(18 + Math.random() * 12),
      status: 'AT_STOP',
    }));

    handleMarkDelivered(nextPending.id);
  };

  const resetSimulation = () => {
    setIsSimulating(false);
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    if (optimizedPlan) {
      setOrders(optimizedPlan.orderedStops.map(o => ({ ...o, status: 'PENDING' })));
      setDriverState(prev => ({
        ...prev,
        currentLocation: [hub.latitude, hub.longitude],
        completedStopsCount: 0,
        remainingStopsCount: orders.length,
        status: 'EN_ROUTE',
      }));
    }
    showToast('Simulation reset to origin Hub', 'info');
  };

  useEffect(() => {
    if (isSimulating) {
      simulationIntervalRef.current = setInterval(() => {
        stepSimulation();
      }, 3500);
    } else {
      if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    }
    return () => {
      if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    };
  }, [isSimulating, orders]);

  return (
    <div className="space-y-6">
      {/* Toast Notification Alert */}
      {notification && (
        <div className={`fixed top-20 right-6 z-50 px-4 py-3 rounded-2xl shadow-2xl border text-xs font-semibold flex items-center gap-2.5 animate-in slide-in-from-top-4 backdrop-blur-md ${
          notification.type === 'success' 
            ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50' 
            : notification.type === 'alert' 
            ? 'bg-rose-950/90 text-rose-300 border-rose-500/50' 
            : 'bg-cyan-950/90 text-cyan-300 border-cyan-500/50'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Top Controls: City Selector & Dispatcher Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
              Dispatcher Command Center
            </h1>
            <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs px-2 py-0.5 rounded-full font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              LIVE SYNC
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-400">
            Hub: <strong className="text-slate-200">{hub.name}</strong> • eLoc: <strong className="text-emerald-400 font-mono">{hub.eLoc}</strong>
          </p>
        </div>

        {/* City Switcher */}
        <div className="flex items-center gap-2 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs">
          <span className="text-slate-400 px-2 font-medium">Urban Hub:</span>
          {['Bangalore', 'Delhi', 'Mumbai'].map((c) => (
            <button
              key={c}
              onClick={() => setCity(c)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                city === c
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metrics Summary Bar */}
      <MetricsBar
        metrics={optimizedPlan?.metrics}
        comparison={optimizedPlan?.comparison}
        onOpenRiskRemediation={() => {
          showToast('Filtering high-risk orders in stop manifest...', 'info');
        }}
      />

      {/* Dispatcher Actions & Simulation Controls */}
      <DispatcherControls
        isSimulating={isSimulating}
        onToggleSimulation={toggleSimulation}
        onStepSimulation={stepSimulation}
        onResetSimulation={resetSimulation}
        onReoptimize={() => runOptimization(hub, orders)}
        onDynamicInsertOrder={handleDynamicInsert}
        isOptimizing={isOptimizing}
      />

      {/* Main Grid: Interactive Map + Order Manifest / Driver Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Mappls Map (7 cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <h2 className="font-bold text-slate-200 text-sm md:text-base">Mappls Interactive Route Map</h2>
            </div>

            {/* View Mode Toggle (Map vs Driver Preview) */}
            <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setActiveTab('MAP')}
                className={`px-3 py-1 rounded font-medium transition-colors ${
                  activeTab === 'MAP' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Map View
              </button>
              <button
                onClick={() => setActiveTab('DRIVER_PREVIEW')}
                className={`px-3 py-1 rounded font-medium transition-colors flex items-center gap-1 ${
                  activeTab === 'DRIVER_PREVIEW' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3 h-3" />
                <span>Driver Mobile View</span>
              </button>
            </div>
          </div>

          {activeTab === 'MAP' ? (
            <div className="h-[520px] w-full">
              <MapplsMapView
                hub={hub}
                stops={orders}
                routePolyline={optimizedPlan?.routePolyline}
                driverState={driverState}
                selectedStopId={selectedStopId}
                onSelectStop={(stop) => setSelectedStopId(stop.id)}
              />
            </div>
          ) : (
            <div className="py-2">
              <DriverView
                hub={hub}
                orderedStops={orders}
                driverState={driverState}
                onMarkDelivered={handleMarkDelivered}
                onMarkFailed={handleMarkFailed}
              />
            </div>
          )}

          {/* Quick Stats Footer */}
          <div className="glass-panel p-3 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <span>Driver: <strong className="text-slate-200">{driverState.driverName}</strong></span>
              <span>•</span>
              <span>Vehicle: <strong className="text-emerald-400">TVS iQube (EV)</strong></span>
            </div>
            <div className="flex items-center gap-3">
              <span>Algorithm: <strong className="text-cyan-300 font-mono">{optimizedPlan?.algorithmUsed}</strong></span>
            </div>
          </div>
        </div>

        {/* Right Column: Order Manifest & Address Risk Scoring (5 cols) */}
        <div className="lg:col-span-5 h-[590px]">
          <OrderBatchTable
            orders={orders}
            selectedStopId={selectedStopId}
            onSelectOrder={(ord) => setSelectedStopId(ord.id)}
            onTriggerRemediation={handleTriggerRemediation}
            onLoadPreset={loadCityOrders}
            onUploadCsv={handleUploadCsv}
          />
        </div>
      </div>
    </div>
  );
}
