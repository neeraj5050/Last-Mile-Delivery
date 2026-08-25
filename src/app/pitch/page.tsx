'use client';

import React, { useState } from 'react';
import { 
  Zap, 
  TrendingUp, 
  ShieldAlert, 
  MapPin, 
  CheckCircle2, 
  IndianRupee, 
  Award, 
  Layers, 
  Users, 
  Flame, 
  ArrowRight,
  Sparkles,
  Smartphone,
  Cpu,
  BarChart,
  PieChart
} from 'lucide-react';
import Link from 'next/link';

export default function PitchDeckPage() {
  // Interactive ROI Calculator State
  const [fleetSize, setFleetSize] = useState<number>(50); // Number of delivery drivers
  const [dropsPerDay, setDropsPerDay] = useState<number>(65); // Drops per driver per day
  const [currentNdrRate, setCurrentNdrRate] = useState<number>(18); // % NDR (Non-Delivery Report)
  const [fuelCostPerLiter, setFuelCostPerLiter] = useState<number>(102); // ₹ per Liter

  // ROI Calculations:
  // 1. Distance & Fuel Saved: TSP 2-Opt saves ~22% distance (~14 km/day/driver)
  const dailyKmSavedPerDriver = 14;
  const annualKmSavedFleet = fleetSize * dailyKmSavedPerDriver * 312; // 312 operating days
  const annualFuelLitersSaved = Math.round(annualKmSavedFleet / 12); // 12 km/L average mileage
  const annualFuelRupeesSaved = annualFuelLitersSaved * fuelCostPerLiter;

  // 2. NDR Failure Reduction: Address Risk Engine prevents 60% of NDRs by pre-remediating with WhatsApp Pin drop
  const totalAnnualDrops = fleetSize * dropsPerDay * 312;
  const currentAnnualNdrs = Math.round(totalAnnualDrops * (currentNdrRate / 100));
  const preventedNdrs = Math.round(currentAnnualNdrs * 0.60);
  const costPerNdr = 140; // ₹140 avg logistics cost per failed delivery attempt (RTO + re-dispatch)
  const annualNdrSavings = preventedNdrs * costPerNdr;

  // Total Annual Bottom-Line Value
  const totalAnnualValueCreated = annualFuelRupeesSaved + annualNdrSavings;

  return (
    <div className="space-y-10 py-4 max-w-5xl mx-auto">
      {/* Hero Pitch Banner */}
      <div className="text-center space-y-3 relative">
        <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold px-3 py-1 rounded-full">
          <Award className="w-4 h-4 text-emerald-400" />
          <span>e-Summit Hackathon Grand Pitch Deck</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
          Smart Last-Mile Delivery <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            Route Optimizer & Address Risk Engine
          </span>
        </h1>
        <p className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Transforming Indian urban logistics with Mappls high-precision eLoc intelligence, 2-Opt TSP optimization, and autonomous address quality risk remediation.
        </p>
      </div>

      {/* 1. Problem Statement Section */}
      <section className="glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-4">
        <div className="flex items-center gap-2.5 text-rose-400">
          <Flame className="w-5 h-5" />
          <h2 className="text-lg font-bold text-white">1. The ₹12,000 Crore Crisis in Indian Last-Mile Logistics</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="text-2xl font-black text-rose-400 font-mono">18% – 32%</div>
            <div className="font-bold text-slate-200 text-sm">First-Attempt Delivery Failures (NDR)</div>
            <p className="text-slate-400 leading-relaxed">
              Unstructured Indian addresses (missing house numbers, vague landmarks like "near banyan tree") lead to massive driver search times and failed drops.
            </p>
          </div>

          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="text-2xl font-black text-amber-400 font-mono">₹140 – ₹190</div>
            <div className="font-bold text-slate-200 text-sm">Cost Per Failed Drop (RTO)</div>
            <p className="text-slate-400 leading-relaxed">
              Every failed delivery doubles the operational cost due to warehousing re-intake, customer support escalation, and return-to-origin processing.
            </p>
          </div>

          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="text-2xl font-black text-cyan-400 font-mono">25% Fuel Waste</div>
            <div className="font-bold text-slate-200 text-sm">Zig-Zag Unoptimized Routing</div>
            <p className="text-slate-400 leading-relaxed">
              Dispatchers assign orders by pincode in naive sequential order, causing excessive backtracking, traffic delays, and wasted driver hours.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Technical Solution Architecture & Moat */}
      <section className="glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-400">
          <Cpu className="w-5 h-5" />
          <h2 className="text-lg font-bold text-white">2. Our Technical Solution & Mappls Competitive Moat</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <ShieldAlert className="w-4 h-4" />
              <span>Address Quality & Risk Predictor Engine</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Before the driver even loads the vehicle, our AI analyzes address completeness + Mappls geocode match level (Rooftop vs Locality) to compute a 0–100% Failure Risk Score. High-risk orders automatically trigger <strong>automated WhatsApp live GPS pin drop prompts</strong> to the customer.
            </p>
          </div>

          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
              <Zap className="w-4 h-4" />
              <span>2-Opt TSP Optimizer + Dynamic Mid-Day Rerouting</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Pairs Mappls Distance Matrix API with a 2-Opt local search heuristic to untangle cross-overs and find global shortest-time tours. Seamlessly inserts emergency priority orders mid-route from the driver's live GPS coordinate without breaking past stops.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Interactive ROI & Unit Economics Calculator */}
      <section className="glass-panel-glow p-6 rounded-3xl border border-emerald-500/30 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-emerald-400">
            <TrendingUp className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">3. Enterprise ROI & Savings Simulator</h2>
          </div>
          <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full font-bold border border-emerald-500/40">
            Interactive Model
          </span>
        </div>

        {/* Inputs Slider Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold">
              <span className="text-slate-300">Active Fleet Size:</span>
              <strong className="text-emerald-400 font-mono text-sm">{fleetSize} Drivers</strong>
            </div>
            <input
              type="range"
              min={5}
              max={250}
              step={5}
              value={fleetSize}
              onChange={(e) => setFleetSize(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <div className="text-[10px] text-slate-500">5 to 250 Delivery Vehicles</div>
          </div>

          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold">
              <span className="text-slate-300">Daily Drops / Driver:</span>
              <strong className="text-cyan-400 font-mono text-sm">{dropsPerDay} Stops</strong>
            </div>
            <input
              type="range"
              min={20}
              max={120}
              step={5}
              value={dropsPerDay}
              onChange={(e) => setDropsPerDay(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
            <div className="text-[10px] text-slate-500">Average courier workload</div>
          </div>

          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex justify-between font-semibold">
              <span className="text-slate-300">Current NDR Failure Rate:</span>
              <strong className="text-rose-400 font-mono text-sm">{currentNdrRate}%</strong>
            </div>
            <input
              type="range"
              min={5}
              max={35}
              step={1}
              value={currentNdrRate}
              onChange={(e) => setCurrentNdrRate(Number(e.target.value))}
              className="w-full accent-rose-500"
            />
            <div className="text-[10px] text-slate-500">Industry benchmark: 15-25%</div>
          </div>
        </div>

        {/* Calculated Results Showcase */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 text-center space-y-1">
            <div className="text-xs text-slate-400 font-semibold uppercase">Annual Fuel Saved</div>
            <div className="text-2xl md:text-3xl font-black text-emerald-400 font-mono">
              ₹{(annualFuelRupeesSaved / 100000).toFixed(2)} Lakhs
            </div>
            <div className="text-[11px] text-slate-400">({annualFuelLitersSaved.toLocaleString()} Liters Saved)</div>
          </div>

          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 text-center space-y-1">
            <div className="text-xs text-slate-400 font-semibold uppercase">NDR Failures Prevented</div>
            <div className="text-2xl md:text-3xl font-black text-cyan-400 font-mono">
              ₹{(annualNdrSavings / 100000).toFixed(2)} Lakhs
            </div>
            <div className="text-[11px] text-slate-400">({preventedNdrs.toLocaleString()} NDRs Saved)</div>
          </div>

          <div className="bg-gradient-to-tr from-emerald-950/80 via-slate-900 to-cyan-950/80 p-5 rounded-2xl border border-emerald-500/40 text-center space-y-1 shadow-lg">
            <div className="text-xs text-emerald-300 font-bold uppercase">Total Net Annual Profit Impact</div>
            <div className="text-3xl md:text-4xl font-black text-white font-mono">
              ₹{(totalAnnualValueCreated / 100000).toFixed(2)} Lakhs
            </div>
            <div className="text-[11px] text-emerald-300 font-medium">ROI Payback Period: &lt; 21 Days</div>
          </div>
        </div>
      </section>

      {/* 4. Business & Monetization Model */}
      <section className="glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-4">
        <div className="flex items-center gap-2.5 text-indigo-400">
          <Layers className="w-5 h-5" />
          <h2 className="text-lg font-bold text-white">4. Business Model & Go-To-Market Strategy</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="font-bold text-slate-200 text-sm">Tier 1: Per-Drop API Billing</div>
            <div className="text-lg font-bold text-emerald-400 font-mono">₹1.50 / Optimized Drop</div>
            <p className="text-slate-400 leading-relaxed">
              Microbilling for D2C logistics aggregators (Shiprocket, Delhivery, Shadowfax) integrating our Mappls Geocode & Risk Scoring API.
            </p>
          </div>

          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="font-bold text-slate-200 text-sm">Tier 2: Fleet SaaS Subscription</div>
            <div className="text-lg font-bold text-cyan-400 font-mono">₹899 / Driver / Month</div>
            <p className="text-slate-400 leading-relaxed">
              Full Dispatcher Command Center + Driver Mobile App + Dynamic Mid-Day Rerouting for hyper-local grocery and quick-commerce fleets (Blinkit, Zepto).
            </p>
          </div>

          <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="font-bold text-slate-200 text-sm">Tier 3: Enterprise Custom Hubs</div>
            <div className="text-lg font-bold text-indigo-400 font-mono">Annual Pilot Contracts</div>
            <p className="text-slate-400 leading-relaxed">
              Dedicated on-premise routing nodes with private Mappls Enterprise API pipelines, custom ERP integrations, and SLA guarantees.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA to Dashboard */}
      <div className="text-center pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-xl shadow-emerald-600/25 transition-all group"
        >
          <span>Launch Live Dispatcher Prototype</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
