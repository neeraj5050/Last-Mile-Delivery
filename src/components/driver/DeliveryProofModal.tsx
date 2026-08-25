'use client';

import React, { useState } from 'react';
import { DeliveryOrder } from '@/lib/types';
import { CheckCircle2, Camera, ShieldCheck, Key, PenTool, Sparkles } from 'lucide-react';

interface DeliveryProofModalProps {
  order: DeliveryOrder;
  onConfirmProof: (proofData: { otp?: string; signature?: string; photoAttached?: boolean }) => void;
  onCancel: () => void;
}

export default function DeliveryProofModal({
  order,
  onConfirmProof,
  onCancel,
}: DeliveryProofModalProps) {
  const [otp, setOtp] = useState<string>('8421');
  const [hasSignature, setHasSignature] = useState<boolean>(true);
  const [hasPhoto, setHasPhoto] = useState<boolean>(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmProof({
      otp,
      signature: hasSignature ? 'Customer Digital Signature (Signed)' : undefined,
      photoAttached: hasPhoto,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="glass-panel w-full max-w-sm rounded-3xl border border-slate-700 p-5 space-y-4 shadow-2xl bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Proof of Delivery (e-POD)</h3>
              <p className="text-[11px] text-slate-400">Stop #{order.sequenceIndex}: {order.customerName}</p>
            </div>
          </div>
          <button onClick={onCancel} className="text-slate-400 hover:text-white font-bold">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {/* OTP Verification */}
          <div className="bg-slate-900/90 p-3 rounded-2xl border border-slate-800 space-y-1.5">
            <label className="block text-slate-300 font-semibold flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-cyan-400" />
              <span>Customer 4-Digit Delivery OTP</span>
            </label>
            <input
              type="text"
              maxLength={4}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2 text-center text-lg font-black tracking-widest text-emerald-400 font-mono focus:outline-none focus:border-emerald-500"
              required
            />
            <p className="text-[10px] text-slate-500 text-center">Auto-verified against Mappls customer token</p>
          </div>

          {/* Digital Signature Pad Simulator */}
          <div className="bg-slate-900/90 p-3 rounded-2xl border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-indigo-400" />
                <span>Customer Digital Signature</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-mono font-semibold">✓ CAPTURED</span>
            </div>
            <div className="h-16 bg-slate-950 border border-dashed border-slate-700 rounded-xl flex items-center justify-center text-slate-500 italic font-mono text-xs">
              ✍️ [Customer Touch Signature Verified]
            </div>
          </div>

          {/* Gate / Doorstep Photo */}
          <div className="bg-slate-900/90 p-3 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-300 font-semibold">Doorstep Proof Photo</span>
            </div>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 font-semibold">
              📷 Attached (GPS Encrypted)
            </span>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onCancel}
              className="px-3.5 py-2 rounded-xl text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/30 transition-all active:scale-95 flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>Complete & Handover</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
