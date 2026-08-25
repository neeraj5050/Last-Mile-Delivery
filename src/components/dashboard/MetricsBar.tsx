import React from 'react';
import { RouteComparison, RouteMetrics } from '@/lib/types';
import { TrendingDown, Fuel, IndianRupee, ShieldAlert, CheckCircle2, Clock, Leaf } from 'lucide-react';

interface MetricsBarProps {
  metrics?: RouteMetrics;
  comparison?: RouteComparison;
  onOpenRiskRemediation?: () => void;
}

export default function MetricsBar({
  metrics,
  comparison,
  onOpenRiskRemediation,
}: MetricsBarProps) {
  if (!metrics || !comparison) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass-panel p-4 rounded-xl border border-slate-800 animate-pulse h-24"></div>
        ))}
      </div>
    );
  }

  const { savings, baseline, optimized } = comparison;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
      {/* 1. Distance Optimization Card */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800/80 hover:border-emerald-500/40 transition-all group relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Distance Saved</span>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
            <TrendingDown className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-white">{savings.distanceKm}</span>
          <span className="text-xs text-slate-400">km ({savings.distancePercentage}%)</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-800/60 pt-1.5">
          <span>Unoptimized: <strong className="text-slate-300">{baseline.totalDistanceKm} km</strong></span>
          <span className="text-emerald-400 font-medium">Now: {optimized.totalDistanceKm} km</span>
        </div>
      </div>

      {/* 2. Fuel & Cost Savings Card */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800/80 hover:border-cyan-500/40 transition-all group relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Fuel & OPEX Saved</span>
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
            <IndianRupee className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-emerald-400">₹{savings.fuelCostInr}</span>
          <span className="text-xs text-slate-400">({savings.fuelLiters} L Fuel)</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-800/60 pt-1.5">
          <span className="flex items-center gap-1 text-emerald-300">
            <Leaf className="w-3 h-3 text-emerald-400" />
            <span>-{savings.co2Kg} kg CO₂</span>
          </span>
          <span className="text-slate-400">Per Van/Shift</span>
        </div>
      </div>

      {/* 3. On-Time Delivery SLA Card */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800/80 hover:border-indigo-500/40 transition-all group relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Predicted SLA Rate</span>
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-white">{optimized.onTimeSlaPercentage}%</span>
          <span className="text-xs text-emerald-400 font-medium">On-Time Target</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-800/60 pt-1.5">
          <span>Total Tour: <strong className="text-slate-300">{Math.round(optimized.totalDurationMinutes / 60)}h {optimized.totalDurationMinutes % 60}m</strong></span>
          <span className="text-slate-400">{optimized.totalStops} Stops</span>
        </div>
      </div>

      {/* 4. Failure Risk Predictor Engine Alert */}
      <div 
        onClick={onOpenRiskRemediation}
        className="glass-panel p-4 rounded-xl border border-slate-800/80 hover:border-rose-500/60 hover:bg-slate-900/90 transition-all cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider">Address Failure Risk</span>
          <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
            <ShieldAlert className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black text-rose-400">{optimized.highRiskOrdersCount}</span>
          <span className="text-xs text-rose-300 font-medium">High Risk Flagged</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-800/60 pt-1.5">
          <span className="text-rose-300 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
            Action Needed
          </span>
          <span className="text-xs text-cyan-400 underline font-medium">Remediate →</span>
        </div>
      </div>
    </div>
  );
}
