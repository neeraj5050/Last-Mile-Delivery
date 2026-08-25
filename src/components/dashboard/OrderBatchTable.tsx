'use client';

import React, { useState } from 'react';
import { DeliveryOrder, PackagePriority, RiskCategory } from '@/lib/types';
import { 
  ShieldAlert, 
  CheckCircle2, 
  Send, 
  PhoneCall, 
  Search, 
  Filter, 
  UploadCloud, 
  FileText, 
  ExternalLink,
  Sparkles,
  AlertTriangle,
  Check
} from 'lucide-react';

interface OrderBatchTableProps {
  orders: DeliveryOrder[];
  selectedStopId?: string | null;
  onSelectOrder: (order: DeliveryOrder) => void;
  onTriggerRemediation: (orderId: string, actionType: string) => void;
  onLoadPreset: (cityName: string) => void;
  onUploadCsv: (fileContent: string) => void;
}

export default function OrderBatchTable({
  orders,
  selectedStopId,
  onSelectOrder,
  onTriggerRemediation,
  onLoadPreset,
  onUploadCsv,
}: OrderBatchTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'HIGH_RISK' | 'PENDING' | 'DELIVERED'>('ALL');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [remediationSentMap, setRemediationSentMap] = useState<{ [orderId: string]: boolean }>({});

  const handleRemediateClick = (e: React.MouseEvent, order: DeliveryOrder) => {
    e.stopPropagation();
    setRemediationSentMap(prev => ({ ...prev, [order.id]: true }));
    onTriggerRemediation(order.id, order.riskAnalysis.remediation.type);
  };

  const filteredOrders = orders.filter((ord) => {
    const matchesSearch = 
      ord.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ord.rawAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ord.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (ord.riskAnalysis?.eLoc && ord.riskAnalysis.eLoc.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterCategory === 'HIGH_RISK') {
      return ord.riskAnalysis?.riskCategory === 'HIGH' || ord.riskAnalysis?.riskCategory === 'CRITICAL';
    }
    if (filterCategory === 'PENDING') {
      return ord.status === 'PENDING' || ord.status === 'IN_TRANSIT';
    }
    if (filterCategory === 'DELIVERED') {
      return ord.status === 'DELIVERED';
    }
    return true;
  });

  const getPriorityBadge = (priority: PackagePriority) => {
    switch (priority) {
      case 'URGENT_MEDICINE':
        return <span className="bg-red-500/20 text-red-300 border border-red-500/40 text-[10px] font-bold px-1.5 py-0.5 rounded">Urgent Med</span>;
      case 'VIP':
        return <span className="bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-bold px-1.5 py-0.5 rounded">VIP</span>;
      case 'HIGH':
        return <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-1.5 py-0.5 rounded">Priority</span>;
      default:
        return <span className="bg-slate-700/40 text-slate-400 border border-slate-700 text-[10px] px-1.5 py-0.5 rounded">Standard</span>;
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 65) return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    if (score >= 40) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  };

  return (
    <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden flex flex-col h-full">
      {/* Header & Preset Selector */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-900/50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-slate-100 text-sm md:text-base">Delivery Stop Manifest</h2>
            <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-full font-mono">
              {orders.length} Stops
            </span>
          </div>
          <p className="text-xs text-slate-400">Real-time address quality verification and sequence manager</p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          {/* Preset Buttons */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-800/80 p-1 rounded-lg border border-slate-700/60 text-xs">
            <span className="text-[10px] text-slate-400 px-1.5 uppercase font-bold">Presets:</span>
            <button
              onClick={() => onLoadPreset('Bangalore')}
              className="px-2 py-1 rounded hover:bg-slate-700 text-slate-200 hover:text-emerald-300 transition-colors"
            >
              Bengaluru
            </button>
            <button
              onClick={() => onLoadPreset('Delhi')}
              className="px-2 py-1 rounded hover:bg-slate-700 text-slate-200 hover:text-emerald-300 transition-colors"
            >
              Delhi NCR
            </button>
            <button
              onClick={() => onLoadPreset('Mumbai')}
              className="px-2 py-1 rounded hover:bg-slate-700 text-slate-200 hover:text-emerald-300 transition-colors"
            >
              Mumbai
            </button>
          </div>

          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Ingest Batch</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="p-3 border-b border-slate-800/60 bg-slate-950/40 flex flex-wrap items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search address, customer, order #, or eLoc..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/60"
          />
        </div>

        <div className="flex items-center gap-1 text-xs">
          {(['ALL', 'HIGH_RISK', 'PENDING', 'DELIVERED'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs transition-colors font-medium ${
                filterCategory === cat
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 max-h-[460px]">
        {filteredOrders.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No matching delivery orders found.
          </div>
        ) : (
          filteredOrders.map((ord, idx) => {
            const isSelected = selectedStopId === ord.id;
            const risk = ord.riskAnalysis;
            const isSent = remediationSentMap[ord.id];

            return (
              <div
                key={ord.id}
                onClick={() => onSelectOrder(ord)}
                className={`p-3.5 transition-colors cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                  isSelected ? 'bg-emerald-950/30 border-l-4 border-l-emerald-500' : 'hover:bg-slate-800/40'
                }`}
              >
                {/* Left: Sequence, Customer & Address info */}
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-200 shrink-0 mt-0.5">
                    {ord.sequenceIndex || idx + 1}
                  </div>

                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-200 text-xs md:text-sm">{ord.customerName}</span>
                      <span className="text-[11px] text-slate-400 font-mono">({ord.orderNumber})</span>
                      {getPriorityBadge(ord.priority)}
                      <span className="text-[11px] text-slate-400">📞 {ord.customerPhone}</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{ord.rawAddress}</p>

                    {/* Geocode Tags */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                      <span className="bg-slate-800/80 text-slate-300 px-2 py-0.5 rounded border border-slate-700/60 flex items-center gap-1 font-mono">
                        <span>eLoc:</span>
                        <strong className="text-emerald-400">{risk?.eLoc || 'MMI000'}</strong>
                      </span>
                      <span className="bg-slate-800/80 text-cyan-300 px-2 py-0.5 rounded border border-slate-700/60 font-medium">
                        Match: {risk?.matchLevel || 'STREET'}
                      </span>
                      {ord.timeWindow && (
                        <span className="text-slate-400">
                          Window: {ord.timeWindow.start} - {ord.timeWindow.end}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Risk Score & Remediation Action Button */}
                <div className="flex items-center gap-3 shrink-0 justify-between md:justify-end border-t md:border-t-0 border-slate-800/60 pt-2 md:pt-0">
                  {/* Risk Score Pill */}
                  <div className="text-right">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Failure Risk:</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getRiskColor(risk?.riskScore || 0)}`}>
                        {risk?.riskScore || 0}%
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 text-right mt-0.5">
                      {risk?.riskCategory} Risk
                    </div>
                  </div>

                  {/* Remediation Trigger Button */}
                  {risk?.riskScore > 35 && (
                    <button
                      onClick={(e) => handleRemediateClick(e, ord)}
                      disabled={isSent}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border shadow-sm ${
                        isSent
                          ? 'bg-emerald-950/60 text-emerald-300 border-emerald-600/40 cursor-default'
                          : 'bg-gradient-to-r from-rose-600/20 to-amber-600/20 hover:from-rose-600/30 hover:to-amber-600/30 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {isSent ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>WhatsApp Triggered</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5 text-rose-400" />
                          <span>Auto Remediation</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CSV / JSON Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-xl rounded-2xl border border-slate-700 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Ingest Raw Delivery Address Batch</h3>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Paste raw delivery address rows (One address per line or CSV with Customer, Address, Phone, Priority):
            </p>

            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Flat 101, Sai Residency, 5th Cross, Indiranagar, Bangalore 560038
Near Sony World Signal, Koramangala 4th Block, Bengaluru
Plot 44, Okhla Phase 3, New Delhi"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (csvText.trim()) {
                    onUploadCsv(csvText);
                    setShowUploadModal(false);
                    setCsvText('');
                  }
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 transition-all"
              >
                Run Geocoding & Risk Engine
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
