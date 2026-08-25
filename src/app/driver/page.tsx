'use client';

import React, { useState, useEffect } from 'react';
import DriverView from '@/components/driver/DriverView';
import MobileBottomNav, { DriverTab } from '@/components/driver/MobileBottomNav';
import MapplsMapView from '@/components/map/MapplsMapView';
import { DeliveryOrder, DriverLiveState, WarehouseHub } from '@/lib/types';
import { SAMPLE_BANGALORE_ORDERS, SAMPLE_HUBS } from '@/lib/sample-data';
import { calculateAddressRisk } from '@/lib/risk-engine';
import { offlineStore } from '@/lib/offline-store';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Navigation, 
  AlertTriangle, 
  Send, 
  IndianRupee, 
  Award, 
  TrendingUp, 
  Radio, 
  PhoneCall, 
  ShieldCheck, 
  MessageSquare,
  Sparkles
} from 'lucide-react';
import Link from 'next/link';

export default function DriverPage() {
  const [hub] = useState<WarehouseHub>(SAMPLE_HUBS['Bangalore']);
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [activeTab, setActiveTab] = useState<DriverTab>('MANIFEST');
  const [chatMessages, setChatMessages] = useState<{ id: string; sender: 'DISPATCHER' | 'RIDER'; text: string; time: string }[]>([
    { id: '1', sender: 'DISPATCHER', text: 'Good morning Suresh! 8 orders assigned for Indiranagar & Koramangala route.', time: '09:00 AM' },
    { id: '2', sender: 'DISPATCHER', text: '⚠️ Note: Stop #2 (Sony World Signal) has a missing flat number. WhatsApp pin requested.', time: '09:15 AM' },
  ]);
  const [inputMsg, setInputMsg] = useState('');

  const [driverState, setDriverState] = useState<DriverLiveState>({
    driverId: 'drv_101',
    driverName: 'Suresh Kumar',
    currentLocation: [12.9719, 77.6412],
    heading: 45,
    speedKmh: 22,
    currentStopIndex: 0,
    status: 'EN_ROUTE',
    batteryLevel: 85,
    completedStopsCount: 0,
    remainingStopsCount: 8,
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    // Try to load cached offline manifest first, otherwise sample data
    const cached = offlineStore.getManifest();
    if (cached && cached.length > 0) {
      setOrders(cached);
      const completed = cached.filter(o => o.status === 'DELIVERED').length;
      setDriverState(prev => ({
        ...prev,
        completedStopsCount: completed,
        remainingStopsCount: cached.length - completed,
      }));
      return;
    }

    const processed: DeliveryOrder[] = SAMPLE_BANGALORE_ORDERS.map((ord, idx) => {
      const geo = {
        matchLevel: ord.rawAddress.includes('Flat') || ord.rawAddress.includes('#') ? 'ROOFTOP' : 'STREET',
        confidenceScore: 0.88,
        eLoc: `MMI${(idx + 1) * 202}`,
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
    offlineStore.saveManifest(processed);
    setDriverState(prev => ({ ...prev, remainingStopsCount: processed.length }));
  }, []);

  const handleMarkDelivered = (orderId: string, proofData?: any) => {
    const updated = orders.map(o => (o.id === orderId ? { ...o, status: 'DELIVERED' as const } : o));
    setOrders(updated);
    offlineStore.saveManifest(updated);

    const completed = updated.filter(o => o.status === 'DELIVERED').length;
    setDriverState(prev => ({
      ...prev,
      completedStopsCount: completed,
      remainingStopsCount: Math.max(0, updated.length - completed),
    }));
    showToast('🎉 Package marked Delivered (e-POD Captured)!');
  };

  const handleMarkFailed = (orderId: string, reason: string) => {
    const updated = orders.map(o => (o.id === orderId ? { ...o, status: 'FAILED' as const, failedReason: reason } : o));
    setOrders(updated);
    offlineStore.saveManifest(updated);
    showToast(`⚠️ NDR Logged: ${reason}`);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const newMsg = {
      id: `msg_${Date.now()}`,
      sender: 'RIDER' as const,
      text: inputMsg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages(prev => [...prev, newMsg]);
    setInputMsg('');

    // Simulated Dispatcher auto-reply after 2 seconds
    setTimeout(() => {
      setChatMessages(prev => [
        ...prev,
        {
          id: `reply_${Date.now()}`,
          sender: 'DISPATCHER',
          text: 'Acknowledged Suresh! Updating route telemetry.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 1800);
  };

  const pendingStops = orders.filter(o => o.status === 'PENDING' || o.status === 'IN_TRANSIT').length;

  return (
    <div className="py-2 max-w-md mx-auto min-h-[90vh] flex flex-col">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-16 left-4 right-4 z-50 px-4 py-2.5 rounded-2xl bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 shadow-2xl text-xs font-semibold flex items-center gap-2 animate-in slide-in-from-top-4 backdrop-blur-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Link */}
      <div className="mb-3 flex items-center justify-between px-1">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Dispatcher Console</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
            PWA STANDALONE APP
          </span>
        </div>
      </div>

      {/* Active Tab View Content */}
      <div className="flex-1">
        {activeTab === 'MANIFEST' && (
          <DriverView
            hub={hub}
            orderedStops={orders}
            driverState={driverState}
            onMarkDelivered={handleMarkDelivered}
            onMarkFailed={handleMarkFailed}
          />
        )}

        {activeTab === 'MAP' && (
          <div className="glass-panel rounded-3xl border border-slate-700 p-4 space-y-3 bg-slate-950">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-sm">Turn-by-Turn Mappls Navigation</h3>
              <span className="text-xs text-emerald-400 font-mono">Live GPS Active</span>
            </div>
            <div className="h-[460px] w-full rounded-2xl overflow-hidden border border-slate-800">
              <MapplsMapView
                hub={hub}
                stops={orders}
                driverState={driverState}
              />
            </div>
          </div>
        )}

        {activeTab === 'DISPATCH_CHAT' && (
          <div className="glass-panel rounded-3xl border border-slate-700 p-4 flex flex-col h-[520px] bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-xs">
                  HQ
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">Hub Dispatcher Control</h4>
                  <p className="text-[10px] text-emerald-400">Online • Indiranagar Hub</p>
                </div>
              </div>
              <a
                href="tel:+919845099881"
                className="bg-slate-800 text-slate-200 p-2 rounded-xl border border-slate-700 hover:bg-slate-700 text-xs"
              >
                <PhoneCall className="w-4 h-4 text-cyan-400" />
              </a>
            </div>

            {/* Chat message list */}
            <div className="flex-1 overflow-y-auto py-3 space-y-2.5 text-xs">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'RIDER' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl p-2.5 ${
                      msg.sender === 'RIDER'
                        ? 'bg-emerald-600 text-white rounded-br-none'
                        : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                    }`}
                  >
                    <p className="leading-relaxed">{msg.text}</p>
                  </div>
                  <span className="text-[9px] text-slate-500 mt-0.5 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Input form */}
            <form onSubmit={handleSendChat} className="flex items-center gap-2 border-t border-slate-800 pt-2">
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                placeholder="Message dispatcher or report road block..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white p-2 rounded-xl shadow-md transition-all active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {activeTab === 'PROFILE' && (
          <div className="glass-panel rounded-3xl border border-slate-700 p-5 space-y-4 bg-slate-950">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center text-2xl shadow-lg">
                🛵
              </div>
              <div>
                <h3 className="font-bold text-white text-base">{driverState.driverName}</h3>
                <p className="text-xs text-emerald-400">ID: DRV-101 • Level 4 Master Courier</p>
                <p className="text-[11px] text-slate-400">TVS iQube EV • KA-03-HA-8821</p>
              </div>
            </div>

            {/* Daily Earnings Card */}
            <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-teal-950/80 rounded-2xl p-4 border border-emerald-500/30 text-center space-y-1">
              <div className="text-[11px] text-emerald-400 font-semibold uppercase">Today's Shift Payout</div>
              <div className="text-3xl font-black text-white font-mono flex items-center justify-center gap-1">
                <IndianRupee className="w-6 h-6 text-emerald-400" />
                <span>880.00</span>
              </div>
              <div className="text-[11px] text-slate-400">
                {driverState.completedStopsCount} Drops Completed • ₹110 / Drop + High-SLA Bonus
              </div>
            </div>

            {/* Performance Stats */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-900/90 p-3 rounded-2xl border border-slate-800 text-center">
                <div className="text-slate-400 text-[10px]">On-Time SLA</div>
                <div className="text-lg font-black text-emerald-400 font-mono">98.4%</div>
              </div>
              <div className="bg-slate-900/90 p-3 rounded-2xl border border-slate-800 text-center">
                <div className="text-slate-400 text-[10px]">Distance Covered</div>
                <div className="text-lg font-black text-cyan-400 font-mono">34.2 km</div>
              </div>
            </div>

            <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-800 text-xs text-slate-400 space-y-1">
              <div className="flex justify-between">
                <span>Mappls PWA Version:</span>
                <strong className="text-slate-200 font-mono">v1.2.0-standalone</strong>
              </div>
              <div className="flex justify-between">
                <span>Offline Storage:</span>
                <strong className="text-emerald-400">Active (IndexedDB)</strong>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        pendingCount={pendingStops}
      />
    </div>
  );
}
