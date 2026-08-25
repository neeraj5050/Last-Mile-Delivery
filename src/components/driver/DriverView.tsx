'use client';

import React, { useState } from 'react';
import { DeliveryOrder, DriverLiveState, WarehouseHub } from '@/lib/types';
import { 
  Navigation, 
  Phone, 
  MessageSquare, 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  ShieldAlert, 
  BatteryCharging, 
  Wifi, 
  Clock, 
  Package, 
  ExternalLink,
  Sparkles,
  AlertTriangle,
  FileCheck2,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import DeliveryProofModal from './DeliveryProofModal';
import { offlineStore } from '@/lib/offline-store';

interface DriverViewProps {
  hub: WarehouseHub;
  orderedStops: DeliveryOrder[];
  driverState: DriverLiveState;
  onMarkDelivered: (orderId: string, proofData?: any) => void;
  onMarkFailed: (orderId: string, reason: string) => void;
}

export default function DriverView({
  hub,
  orderedStops,
  driverState,
  onMarkDelivered,
  onMarkFailed,
}: DriverViewProps) {
  const [selectedFailedOrderId, setSelectedFailedOrderId] = useState<string | null>(null);
  const [failReason, setFailReason] = useState('Customer Unreachable / Phone Switched Off');
  const [orderForProofModal, setOrderForProofModal] = useState<DeliveryOrder | null>(null);

  const triggerHaptic = (pattern: number[] = [50, 100, 50]) => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {}
    }
  };

  const handleStartDeliverFlow = (order: DeliveryOrder) => {
    setOrderForProofModal(order);
  };

  const handleConfirmProof = (proofData: any) => {
    if (!orderForProofModal) return;

    // Haptic vibration feedback on successful delivery
    triggerHaptic([60, 80, 60]);

    // Fire celebratory confetti!
    try {
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#10b981', '#06b6d4', '#3b82f6', '#f59e0b'],
      });
    } catch (e) {}

    // Queue offline action if offline
    if (typeof window !== 'undefined' && !navigator.onLine) {
      offlineStore.queueOfflineAction({
        orderId: orderForProofModal.id,
        type: 'DELIVERED',
        proofData,
      });
    }

    onMarkDelivered(orderForProofModal.id, proofData);
    setOrderForProofModal(null);
  };

  const handleFailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFailedOrderId) {
      triggerHaptic([100, 50, 100, 50]); // Error vibration pattern
      if (typeof window !== 'undefined' && !navigator.onLine) {
        offlineStore.queueOfflineAction({
          orderId: selectedFailedOrderId,
          type: 'FAILED',
          reason: failReason,
        });
      }
      onMarkFailed(selectedFailedOrderId, failReason);
      setSelectedFailedOrderId(null);
    }
  };

  const currentStop = orderedStops.find(s => s.status === 'IN_TRANSIT') || 
                      orderedStops.find(s => s.status === 'PENDING') || 
                      orderedStops[orderedStops.length - 1];

  return (
    <div className="max-w-md mx-auto w-full glass-panel rounded-3xl border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col bg-slate-950 pb-16">
      {/* Driver Mobile Top Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-4 border-b border-slate-700/80">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <div className="flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>LIVE GPS SYNC</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <span>4G MMI</span>
            </span>
            <span className="flex items-center gap-1">
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
              <span>{driverState.batteryLevel}%</span>
            </span>
          </div>
        </div>

        {/* Driver Profile Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-emerald-500/20">
              🛵
            </div>
            <div>
              <h3 className="font-bold text-white text-base">{driverState.driverName}</h3>
              <p className="text-xs text-emerald-400 flex items-center gap-1">
                <span>Vehicle: TVS iQube (KA-03-HA-8821)</span>
              </p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xl font-black text-white font-mono">
              {driverState.completedStopsCount} / {orderedStops.length}
            </div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Stops Completed</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full transition-all duration-500 rounded-full"
            style={{ width: `${(driverState.completedStopsCount / (orderedStops.length || 1)) * 100}%` }}
          />
        </div>
      </div>

      {/* Active Navigation Card (If has current stop) */}
      {currentStop && (
        <div className="p-4 bg-gradient-to-b from-emerald-950/40 via-slate-900/60 to-slate-950 border-b border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span>NEXT ACTIVE STOP #{currentStop.sequenceIndex}</span>
            </span>
            <span className="text-xs text-slate-400 font-mono">eLoc: <strong className="text-emerald-400">{currentStop.riskAnalysis?.eLoc}</strong></span>
          </div>

          <h4 className="font-bold text-white text-base mb-1">{currentStop.customerName}</h4>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">{currentStop.rawAddress}</p>

          {/* Risk Alert if any */}
          {currentStop.riskAnalysis?.riskScore > 35 && (
            <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl p-2.5 mb-3 flex items-start gap-2 text-xs">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-rose-300">
                  Address Quality Notice ({currentStop.riskAnalysis.riskScore}% Failure Risk)
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  {currentStop.riskAnalysis.issues[0] || 'Unconfirmed gate or landmark. Call customer before turning.'}
                </p>
              </div>
            </div>
          )}

          {/* Action Quick Triggers */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            <a
              href={`tel:${currentStop.customerPhone}`}
              className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-xl text-xs font-semibold transition-colors border border-slate-700 active:scale-95"
            >
              <Phone className="w-3.5 h-3.5 text-cyan-400" />
              <span>Call</span>
            </a>

            <a
              href={`https://wa.me/${currentStop.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi ${currentStop.customerName}, your delivery agent from Mappls Logistics is en-route! Please share your live gate pin drop if needed.`)}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 py-2 rounded-xl text-xs font-semibold transition-colors border border-emerald-600/40 active:scale-95"
            >
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp</span>
            </a>

            <a
              href={`https://maps.google.com/?q=${currentStop.latitude},${currentStop.longitude}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 py-2 rounded-xl text-xs font-semibold transition-colors border border-indigo-600/40 active:scale-95"
            >
              <Navigation className="w-3.5 h-3.5 text-indigo-400" />
              <span>Navigate</span>
            </a>
          </div>

          {/* Delivery Status Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleStartDeliverFlow(currentStop)}
              disabled={currentStop.status === 'DELIVERED'}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all active:scale-95 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Deliver (e-POD)</span>
            </button>

            <button
              onClick={() => setSelectedFailedOrderId(currentStop.id)}
              disabled={currentStop.status === 'DELIVERED' || currentStop.status === 'FAILED'}
              className="w-full py-2.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 border border-rose-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
            >
              <XCircle className="w-4 h-4 text-rose-400" />
              <span>Report Issue</span>
            </button>
          </div>
        </div>
      )}

      {/* Stop Cards List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[380px]">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
          Today's Delivery Manifest
        </div>

        {orderedStops.map((stop, idx) => {
          const isDelivered = stop.status === 'DELIVERED';
          const isFailed = stop.status === 'FAILED';

          return (
            <div
              key={stop.id}
              className={`p-3 rounded-2xl border transition-all text-xs ${
                isDelivered
                  ? 'bg-slate-900/40 border-emerald-900/40 opacity-70'
                  : isFailed
                  ? 'bg-rose-950/20 border-rose-900/40'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-[11px] text-slate-200">
                    {stop.sequenceIndex || idx + 1}
                  </span>
                  <span className="font-semibold text-slate-200">{stop.customerName}</span>
                </div>

                <div>
                  {isDelivered ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                    </span>
                  ) : isFailed ? (
                    <span className="text-rose-400 font-bold flex items-center gap-1 text-[11px]">
                      <XCircle className="w-3.5 h-3.5" /> Failed
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px]">Pending</span>
                  )}
                </div>
              </div>

              <p className="text-slate-400 text-[11px] line-clamp-2 mb-2">{stop.rawAddress}</p>

              {!isDelivered && !isFailed && (
                <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[11px]">
                  <span className="font-mono text-emerald-400">eLoc: {stop.riskAnalysis?.eLoc}</span>
                  <button
                    onClick={() => handleStartDeliverFlow(stop)}
                    className="text-emerald-400 hover:underline font-semibold"
                  >
                    Quick Deliver ✓
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* e-POD Proof of Delivery Modal */}
      {orderForProofModal && (
        <DeliveryProofModal
          order={orderForProofModal}
          onConfirmProof={handleConfirmProof}
          onCancel={() => setOrderForProofModal(null)}
        />
      )}

      {/* NDR / Failure Modal */}
      {selectedFailedOrderId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-sm rounded-2xl border border-slate-700 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
                <h3 className="font-bold text-white text-sm">Report Delivery NDR Issue</h3>
              </div>
              <button
                onClick={() => setSelectedFailedOrderId(null)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFailSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Non-Delivery Reason (NDR)</label>
                <select
                  value={failReason}
                  onChange={(e) => setFailReason(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-100 focus:outline-none focus:border-rose-500"
                >
                  <option value="Customer Unreachable / Phone Switched Off">📵 Customer Unreachable / Switched Off</option>
                  <option value="Incomplete Address / Building Not Found">🏢 Incomplete Address / Building Not Found</option>
                  <option value="Gated Society Access Denied">🚧 Gated Society Access Denied</option>
                  <option value="Customer Rescheduled Delivery">📅 Customer Rescheduled Delivery</option>
                  <option value="Customer Rejected Package / Cash on Delivery Issue">💵 COD / Payment Dispute</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedFailedOrderId(null)}
                  className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-lg font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 transition-all"
                >
                  Confirm NDR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
