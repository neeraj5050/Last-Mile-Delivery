'use client';

import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  StepForward, 
  Zap, 
  PlusCircle, 
  Send,
  Navigation,
  Sparkles
} from 'lucide-react';
import { PackagePriority } from '@/lib/types';

interface DispatcherControlsProps {
  isSimulating: boolean;
  onToggleSimulation: () => void;
  onStepSimulation: () => void;
  onResetSimulation: () => void;
  onReoptimize: () => void;
  onDynamicInsertOrder: (newOrder: {
    customerName: string;
    customerPhone: string;
    rawAddress: string;
    priority: PackagePriority;
  }) => void;
  isOptimizing: boolean;
}

export default function DispatcherControls({
  isSimulating,
  onToggleSimulation,
  onStepSimulation,
  onResetSimulation,
  onReoptimize,
  onDynamicInsertOrder,
  isOptimizing,
}: DispatcherControlsProps) {
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [customerName, setCustomerName] = useState('Dr. Radhika Sen');
  const [customerPhone, setCustomerPhone] = useState('+91 99450 77112');
  const [rawAddress, setRawAddress] = useState('Flat 204, Esteem Classic, 4th Cross, Indiranagar, Bangalore');
  const [priority, setPriority] = useState<PackagePriority>('URGENT_MEDICINE');

  const handleInsertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawAddress.trim()) return;

    onDynamicInsertOrder({
      customerName,
      customerPhone,
      rawAddress,
      priority,
    });

    setShowInsertModal(false);
  };

  return (
    <div className="glass-panel p-4 rounded-2xl border border-slate-800/80 mb-6 flex flex-wrap items-center justify-between gap-4">
      {/* Left: Re-Optimization Action */}
      <div className="flex items-center gap-3">
        <button
          onClick={onReoptimize}
          disabled={isOptimizing}
          className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white px-4 py-2 rounded-xl text-xs md:text-sm font-bold shadow-lg shadow-emerald-500/20 transition-all active:scale-95 disabled:opacity-50"
        >
          <Zap className={`w-4 h-4 ${isOptimizing ? 'animate-spin' : ''}`} />
          <span>{isOptimizing ? 'Computing 2-Opt Matrix...' : 'Run TSP Route Optimizer'}</span>
        </button>

        <button
          onClick={() => setShowInsertModal(true)}
          className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 px-3.5 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all active:scale-95 shadow-sm"
        >
          <PlusCircle className="w-4 h-4 text-amber-400" />
          <span>+ Dynamic Mid-Day Insert</span>
        </button>
      </div>

      {/* Right: Live Fleet Telemetry Simulator */}
      <div className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
        <span className="text-[11px] text-slate-400 font-semibold px-2 flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${isSimulating ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`}></span>
          <span>Fleet Sim:</span>
        </span>

        <button
          onClick={onToggleSimulation}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            isSimulating
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
          }`}
        >
          {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isSimulating ? 'Pause' : 'Start Live Sim'}</span>
        </button>

        <button
          onClick={onStepSimulation}
          title="Deliver Next Stop"
          className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <StepForward className="w-4 h-4" />
        </button>

        <button
          onClick={onResetSimulation}
          title="Reset Simulation"
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Dynamic Mid-Day Insert Modal */}
      {showInsertModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl border border-slate-700 p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <PlusCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Dynamic Mid-Day Priority Insertion</h3>
                  <p className="text-[11px] text-slate-400">Insert emergency parcel into driver's active route</p>
                </div>
              </div>
              <button
                onClick={() => setShowInsertModal(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleInsertSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Customer Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Phone Number</label>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Raw Delivery Address</label>
                <textarea
                  rows={3}
                  value={rawAddress}
                  onChange={(e) => setRawAddress(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Priority Tier</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PackagePriority)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-amber-500"
                >
                  <option value="URGENT_MEDICINE">🚨 Urgent Medicine / Life-Saving</option>
                  <option value="VIP">⭐ VIP Same-Day SLA</option>
                  <option value="HIGH">⚡ High Priority</option>
                  <option value="NORMAL">📦 Standard Delivery</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowInsertModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/30 transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Dynamic Re-Sequence Route</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
