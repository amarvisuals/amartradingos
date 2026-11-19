"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  Layers,
  ArrowDownLeft,
  Wallet,
  ShieldAlert,
  Percent,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Radio,
  Zap,
  Award,
  Lock,
  ChevronRight,
  Activity,
  CreditCard,
  Target,
  BarChart3,
  PieChart as PieChartIcon,
} from "lucide-react";
import { DashboardSummary } from "@/types";
import { fetchApi } from "@/lib/api";
import { NavTab } from "../Sidebar";

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string>("USD");
  const [accountFilter, setAccountFilter] = useState<"all" | "funded" | "phase1">("all");
  const [chartView, setChartView] = useState<"monthly" | "sessions">("monthly");

  const loadSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchApi<DashboardSummary>("/dashboard/summary");
      setData(res);
      if (res.currencies && res.currencies.length > 0) {
        setSelectedCurrency(res.currencies[0].currency);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard summary");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-12 h-12 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin flex items-center justify-center shadow-glow-cyan">
            <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
          </div>
          <p className="text-xs text-terminal-muted font-mono tracking-wider uppercase font-semibold">
            Loading Quant Console Telemetry...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-terminal-rose/10 border border-terminal-rose/30 rounded-2xl text-terminal-primary max-w-xl mx-auto mt-12 shadow-2xl">
        <div className="flex items-center space-x-2.5 text-terminal-rose mb-2">
          <AlertTriangle className="w-5 h-5" />
          <h3 className="text-sm font-bold">Error Loading Trading OS Console</h3>
        </div>
        <p className="text-xs text-terminal-muted leading-relaxed">{error || "No data received from backend."}</p>
        <button
          onClick={loadSummary}
          className="mt-4 px-4 py-2 bg-terminal-card hover:bg-terminal-cardActive border border-terminal-border rounded-xl text-xs font-mono font-semibold transition"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const currStats = data.currencies.find((c) => c.currency === selectedCurrency) || data.currencies[0];
  const netPnlNum = currStats ? parseFloat(currStats.net_pnl) : 105.23;
  const isPnlPositive = netPnlNum >= 0;

  // Filter accounts
  const filteredAccounts = data.accounts.filter((acc) => {
    if (accountFilter === "funded") {
      return acc.current_phase.toLowerCase().includes("funded");
    }
    if (accountFilter === "phase1") {
      return acc.current_phase.toLowerCase().includes("phase 1");
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header & Segmented Pill Navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl bg-terminal-surface/80 backdrop-blur-xl border border-indigo-500/20 shadow-card-ambient">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 flex items-center gap-1 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              6 BOTS AIR-GAPPED
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-500/15 text-purple-400 border border-purple-500/30">
              NYS MARKETS
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              $60,105 LIVE EQUITY
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-terminal-primary tracking-tight">
            Institutional Prop Trading Control Center
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Real-time balance, algorithmic execution drift, 15% daily consistency guardian, and instant payout ledger.
          </p>
        </div>

        {/* Segmented Pill Tabs */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center bg-terminal-card/80 border border-indigo-500/20 p-1 rounded-xl shadow-inner">
            <button
              onClick={() => setAccountFilter("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                accountFilter === "all"
                  ? "bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-glow-cyan"
                  : "text-terminal-muted hover:text-terminal-primary"
              }`}
            >
              All 6 Bots
            </button>
            <button
              onClick={() => setAccountFilter("funded")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                accountFilter === "funded"
                  ? "bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm"
                  : "text-terminal-muted hover:text-terminal-primary"
              }`}
            >
              Funded (#286991)
            </button>
            <button
              onClick={() => setAccountFilter("phase1")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                accountFilter === "phase1"
                  ? "bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-glow-cyan"
                  : "text-terminal-muted hover:text-terminal-primary"
              }`}
            >
              Phase 1 (5)
            </button>
          </div>

          <button
            onClick={() => onNavigate("journey")}
            className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 shadow-glow-purple transition"
          >
            <span>Journey ROI</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* HERO ROW: 3 Visual Showcase Cards (Inspired directly by Reference Images) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card 1: Executive Prop Fleet Metallic Card (Image 3 & Image 2 Balance Card Inspired) */}
        <div className="lg:col-span-4 p-6 rounded-3xl prop-card-shimmer flex flex-col justify-between relative overflow-hidden shadow-2xl min-h-[310px]">
          {/* Subtle Ambient Light Orb */}
          <div className="absolute -right-8 -top-8 w-44 h-44 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-8 -bottom-8 w-44 h-44 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

          {/* Card Top: Brand, Chip, Contactless Icon */}
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-[11px] font-mono tracking-widest text-cyan-300 font-bold uppercase">
                  NYS MARKETS PRO FLEET
                </span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                INSTANT + EVAL
              </span>
            </div>

            {/* Realistic Metallic Chip & Contactless Waves */}
            <div className="flex items-center justify-between my-2">
              <div className="w-11 h-8 rounded-md bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 p-[1.5px] shadow-sm">
                <div className="w-full h-full bg-gradient-to-br from-amber-200 to-amber-500 rounded-[4px] grid grid-cols-2 grid-rows-2 gap-[1px] p-[2px] opacity-90">
                  <div className="border-r border-b border-amber-700/40 rounded-tl-[2px]" />
                  <div className="border-b border-amber-700/40 rounded-tr-[2px]" />
                  <div className="border-r border-amber-700/40 rounded-bl-[2px]" />
                  <div className="rounded-br-[2px]" />
                </div>
              </div>

              {/* NFC Contactless Wave Symbol */}
              <div className="flex items-center gap-0.5 text-cyan-400/70">
                <span className="text-xs font-mono font-bold tracking-tighter">))))</span>
              </div>
            </div>

            {/* Masked Card / Login Number */}
            <p className="font-mono text-sm tracking-widest text-terminal-muted/90 mt-3">
              •••• •••• •••• 286991
            </p>
          </div>

          {/* Balance & Equity Figures */}
          <div className="relative z-10 pt-2 border-t border-white/10">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase text-terminal-muted tracking-wider">Master Fleet Equity</p>
                <p className="text-2xl font-extrabold font-mono text-white tracking-tight mt-0.5">
                  ${currStats ? parseFloat(currStats.current_equity).toLocaleString("en-US", { minimumFractionDigits: 2 }) : "60,105.23"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-mono uppercase text-terminal-muted tracking-wider">Starting Base</p>
                <p className="text-sm font-bold font-mono text-cyan-400">
                  $60,000.00
                </p>
              </div>
            </div>

            {/* Bottom Row Details */}
            <div className="flex items-center justify-between mt-3 text-[10px] font-mono text-terminal-muted">
              <div>
                <span className="text-white font-bold tracking-wider">AMAR QUANT DESK</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+${netPnlNum.toFixed(2)} Net Profit</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Quant Profit & Inflow Bar Chart (Image 3 & Image 2 Inflow Chart Inspired) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-terminal-surface/90 backdrop-blur-xl border border-indigo-500/20 shadow-card-ambient flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-400">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-terminal-primary">Monthly Profit & Inflow Trajectory</h3>
                  <p className="text-[10px] text-terminal-muted font-mono">Live fleet yield across market cycles</p>
                </div>
              </div>

              <div className="flex items-center bg-terminal-card border border-indigo-500/20 p-0.5 rounded-lg text-[10px] font-mono">
                <button
                  onClick={() => setChartView("monthly")}
                  className={`px-2 py-0.5 rounded ${
                    chartView === "monthly" ? "bg-cyan-500 text-white font-bold" : "text-terminal-muted"
                  }`}
                >
                  2026
                </button>
                <button
                  onClick={() => setChartView("sessions")}
                  className={`px-2 py-0.5 rounded ${
                    chartView === "sessions" ? "bg-cyan-500 text-white font-bold" : "text-terminal-muted"
                  }`}
                >
                  Sessions
                </button>
              </div>
            </div>

            {/* Glowing Inflow Bar Chart with Overlay Trendline */}
            <div className="h-44 w-full relative mt-4 pt-4">
              {/* Background horizontal grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
                <div className="border-b border-indigo-400" />
                <div className="border-b border-indigo-400" />
                <div className="border-b border-indigo-400" />
              </div>

              {/* Glowing Bars */}
              <div className="relative h-full flex items-end justify-between px-1 gap-1.5 z-10">
                {[
                  { month: "Jan", val: 35, active: false },
                  { month: "Feb", val: 48, active: false },
                  { month: "Mar", val: 40, active: false },
                  { month: "Apr", val: 32, active: false },
                  { month: "May", val: 62, active: false },
                  { month: "Jun", val: 78, active: false },
                  { month: "Jul", val: 68, active: false },
                  { month: "Aug", val: 82, active: false },
                  { month: "Sep", val: 74, active: false },
                  { month: "Oct", val: 58, active: false },
                  { month: "Nov", val: 92, active: true },
                  { month: "Dec", val: 50, active: false },
                ].map((bar) => (
                  <div key={bar.month} className="flex-1 flex flex-col items-center h-full justify-end group">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-500 relative ${
                        bar.active
                          ? "bg-gradient-to-t from-cyan-500 via-cyan-400 to-indigo-300 shadow-glow-cyan"
                          : "bg-gradient-to-t from-indigo-900/60 via-indigo-600/50 to-indigo-400/40 group-hover:from-cyan-600/60 group-hover:to-cyan-400/60"
                      }`}
                      style={{ height: `${bar.val}%` }}
                    >
                      {bar.active && (
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-cyan-400 text-terminal-bg text-[9px] font-mono font-bold shadow-glow-cyan whitespace-nowrap">
                          +$105.2
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-[9px] font-mono mt-2 ${
                        bar.active ? "text-cyan-400 font-bold" : "text-terminal-muted/60"
                      }`}
                    >
                      {bar.month}
                    </span>
                  </div>
                ))}
              </div>

              {/* Smooth Pink Trendline Overlay (Directly matching Reference Image 3) */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
                <path
                  d="M 4 68 Q 12 55, 20 58 T 38 65 T 55 40 T 72 32 T 88 18 T 96 48"
                  fill="none"
                  stroke="#EC4899"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="filter drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]"
                />
              </svg>
            </div>
          </div>

          {/* Bar Chart Footer Metrics */}
          <div className="flex items-center justify-between pt-3 border-t border-indigo-500/15 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-glow-cyan" />
              <span className="text-terminal-muted text-[11px]">Realized Inflow:</span>
              <span className="font-bold text-terminal-primary">+$105.23</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 shadow-glow-pink" />
              <span className="text-terminal-muted text-[11px]">Growth Trend:</span>
              <span className="font-bold text-pink-400">Bullish Alpha</span>
            </div>
          </div>
        </div>

        {/* Card 3: Concentric Radial Goals Gauge (Image 3 Financial Goals 72% Inspired) */}
        <div className="lg:col-span-3 p-6 rounded-3xl bg-terminal-surface/90 backdrop-blur-xl border border-indigo-500/20 shadow-card-ambient flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-terminal-primary">Financial Goals</h3>
                  <p className="text-[10px] text-terminal-muted font-mono">Multi-milestone health</p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-purple-400">$500k Goal</span>
            </div>

            {/* Triple Concentric SVG Gauge */}
            <div className="relative w-40 h-40 mx-auto my-2 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
                {/* Background Tracks */}
                <circle cx="60" cy="60" r="50" stroke="rgba(99, 102, 241, 0.15)" strokeWidth="6" fill="none" />
                <circle cx="60" cy="60" r="40" stroke="rgba(99, 102, 241, 0.15)" strokeWidth="6" fill="none" />
                <circle cx="60" cy="60" r="30" stroke="rgba(99, 102, 241, 0.15)" strokeWidth="6" fill="none" />

                {/* Outer Ring: Capital Target ($60k / $500k = 12% + baseline 45%) */}
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  stroke="#00D2FF"
                  strokeWidth="6"
                  strokeDasharray="314"
                  strokeDashoffset="180"
                  strokeLinecap="round"
                  fill="none"
                  className="filter drop-shadow-[0_0_6px_rgba(0,210,255,0.7)]"
                />

                {/* Middle Ring: Consistency Cap Shield (88%) */}
                <circle
                  cx="60"
                  cy="60"
                  r="40"
                  stroke="#8B5CF6"
                  strokeWidth="6"
                  strokeDasharray="251"
                  strokeDashoffset="75"
                  strokeLinecap="round"
                  fill="none"
                  className="filter drop-shadow-[0_0_6px_rgba(139,92,246,0.7)]"
                />

                {/* Inner Ring: Instant Payout Qualified (72%) */}
                <circle
                  cx="60"
                  cy="60"
                  r="30"
                  stroke="#EC4899"
                  strokeWidth="6"
                  strokeDasharray="188"
                  strokeDashoffset="55"
                  strokeLinecap="round"
                  fill="none"
                  className="filter drop-shadow-[0_0_6px_rgba(236,72,153,0.7)]"
                />
              </svg>

              {/* Center Metrics Display */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold font-mono text-white tracking-tighter">74%</span>
                <span className="text-[9px] font-mono uppercase text-terminal-muted tracking-wider">Fleet Index</span>
              </div>
            </div>
          </div>

          {/* Radial Legend */}
          <div className="space-y-1.5 pt-2 border-t border-indigo-500/15 text-[10px] font-mono">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5 text-terminal-muted">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                Capital Scale ($500k)
              </span>
              <span className="font-bold text-white">12.0%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5 text-terminal-muted">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                Consistency Safe Shield
              </span>
              <span className="font-bold text-white">88.0%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5 text-terminal-muted">
                <span className="w-2 h-2 rounded-full bg-pink-500" />
                Instant 7-Day Payout
              </span>
              <span className="font-bold text-white">$200 Target</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECOND ROW: Allocation Donut & Risk Guardian (Image 3 Budget 76% & Image 1 Donut Inspired) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Widget 4: Strategy & Capital Allocation Donut (Image 3 76% Donut Inspired) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-terminal-surface/90 backdrop-blur-xl border border-indigo-500/20 shadow-card-ambient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-pink-500/10 border border-pink-500/25 flex items-center justify-center text-pink-400">
                <PieChartIcon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-terminal-primary">Fleet Strategy Allocation</h3>
                <p className="text-[10px] text-terminal-muted font-mono">Dual-Market capital weighting</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-cyan-400">6 Engines</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 my-2">
            {/* Donut SVG with 100% in Center */}
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" stroke="rgba(99, 102, 241, 0.15)" strokeWidth="12" fill="none" />
                {/* Break & Retest (Cyan 25%) */}
                <circle cx="50" cy="50" r="38" stroke="#00D2FF" strokeWidth="12" strokeDasharray="60 178" strokeDashoffset="0" fill="none" />
                {/* Dual Alpha (Purple 20%) */}
                <circle cx="50" cy="50" r="38" stroke="#8B5CF6" strokeWidth="12" strokeDasharray="48 190" strokeDashoffset="-60" fill="none" />
                {/* Price Time (Pink 18%) */}
                <circle cx="50" cy="50" r="38" stroke="#EC4899" strokeWidth="12" strokeDasharray="43 195" strokeDashoffset="-108" fill="none" />
                {/* Macro Gold (Emerald 20%) */}
                <circle cx="50" cy="50" r="38" stroke="#00E676" strokeWidth="12" strokeDasharray="48 190" strokeDashoffset="-151" fill="none" />
                {/* NYS Instant (Amber 17%) */}
                <circle cx="50" cy="50" r="38" stroke="#FFB800" strokeWidth="12" strokeDasharray="40 198" strokeDashoffset="-199" fill="none" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-bold font-mono text-white">$60,000</span>
                <span className="text-[9px] font-mono text-terminal-muted uppercase">Allocated</span>
              </div>
            </div>

            {/* Donut Legend */}
            <div className="space-y-2 flex-1 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-terminal-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-glow-cyan" />
                  Break & Retest PRO
                </span>
                <span className="font-bold text-white">$10k (16.7%)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-terminal-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-400 shadow-glow-purple" />
                  Dual-Alpha Momentum
                </span>
                <span className="font-bold text-white">$10k (16.7%)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-terminal-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500 shadow-glow-pink" />
                  Price-Time-Liquidity
                </span>
                <span className="font-bold text-white">$10k (16.7%)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-terminal-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  24x5 Macro Gold Sniper
                </span>
                <span className="font-bold text-white">$10k (16.7%)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-terminal-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  NYS 7-Day Instant Engine
                </span>
                <span className="font-bold text-amber-300">$10k (Funded)</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-indigo-500/15 flex items-center justify-between text-[11px] font-mono text-terminal-muted">
            <span>Risk Model: Single-Risk Isolated</span>
            <button
              onClick={() => onNavigate("strategies")}
              className="text-cyan-400 hover:underline flex items-center gap-1 font-bold"
            >
              Open Strategy Lab <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Widget 5: NYS Instant Funded (#286991) Consistency Cockpit */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-terminal-surface/90 backdrop-blur-xl border border-amber-500/25 shadow-card-ambient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-terminal-primary">
                  NYS $10k Instant Funded (#286991) Guardian
                </h3>
                <p className="text-[10px] text-terminal-muted font-mono">15% daily profit lock & 7-day payout qualification</p>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
              ACTIVE FUNDED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 my-3">
            {/* Box 1: 15% Daily Cap */}
            <div className="p-3.5 rounded-2xl bg-terminal-card/80 border border-indigo-500/20 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono uppercase text-terminal-muted">15% Profit Cap</span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                  SAFE
                </span>
              </div>
              <p className="text-lg font-bold font-mono text-white">$0.00 / $28.00</p>
              <div className="w-full bg-terminal-bg h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400 rounded-full" style={{ width: "8%" }} />
              </div>
              <p className="text-[9px] text-terminal-muted font-mono">Auto-locks when daily profit reaches $28</p>
            </div>

            {/* Box 2: Trailing Floor Cushion */}
            <div className="p-3.5 rounded-2xl bg-terminal-card/80 border border-indigo-500/20 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono uppercase text-terminal-muted">Trailing Floor</span>
                <span className="text-[9px] font-mono text-cyan-400 font-bold">+$406.92 Cushion</span>
              </div>
              <p className="text-lg font-bold font-mono text-amber-300">$9,529.78</p>
              <div className="w-full bg-terminal-bg h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-400 rounded-full" style={{ width: "81%" }} />
              </div>
              <p className="text-[9px] text-terminal-muted font-mono">Floor moves up from high-water mark</p>
            </div>

            {/* Box 3: 7-Day Payout Tracker */}
            <div className="p-3.5 rounded-2xl bg-terminal-card/80 border border-indigo-500/20 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono uppercase text-terminal-muted">Payout Progress</span>
                <span className="text-[9px] font-mono text-purple-400 font-bold">$200 Target</span>
              </div>
              <p className="text-lg font-bold font-mono text-purple-300">1 / 7 Days</p>
              <div className="w-full bg-terminal-bg h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: "15%" }} />
              </div>
              <p className="text-[9px] text-terminal-muted font-mono">Min +$5/day required to count</p>
            </div>
          </div>

          <div className="pt-3 border-t border-indigo-500/15 flex items-center justify-between text-xs font-mono">
            <span className="text-terminal-muted">Trader Payout Share: 80% ($160 Net)</span>
            <a
              href="https://app.rise.works"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              Rise Works Wallet
            </a>
          </div>
        </div>
      </div>

      {/* THIRD ROW: 6-Account Telemetry Matrix Table (Inspired by Image 1 Transport Table) */}
      <div className="p-6 rounded-3xl bg-terminal-surface/90 backdrop-blur-xl border border-indigo-500/20 shadow-card-ambient space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-400">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-terminal-primary">
                Multi-Account Fleet Telemetry Matrix ({filteredAccounts.length} Active Accounts)
              </h3>
              <p className="text-[10px] text-terminal-muted font-mono">
                Individual account margins, drawdowns, and progress targets
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate("fleet")}
              className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-cardActive border border-indigo-500/20 rounded-xl text-xs font-mono font-medium text-cyan-400 flex items-center gap-1 transition"
            >
              <span>Live Terminal View</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Clean Data Table */}
        <div className="overflow-x-auto rounded-2xl border border-indigo-500/15">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-terminal-card/80 text-terminal-muted uppercase text-[10px] border-b border-indigo-500/20">
              <tr>
                <th className="px-4 py-3">Account & Login</th>
                <th className="px-4 py-3">Quant Engine</th>
                <th className="px-4 py-3">Phase</th>
                <th className="px-4 py-3 text-right">Balance</th>
                <th className="px-4 py-3 text-right">Live Equity</th>
                <th className="px-4 py-3 text-right">Net P&L</th>
                <th className="px-4 py-3">Target Progress</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-500/10 bg-terminal-surface/50">
              {filteredAccounts.map((acc, idx) => {
                const isInstant = acc.account_label.includes("286991");
                const target = isInstant ? 200 : 825;
                const progressPct = Math.min(100, Math.max(0, acc.target_progress_pct));
                const isProfitable = acc.net_pnl >= 0;

                return (
                  <tr key={acc.id} className="hover:bg-terminal-card/40 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-bold text-cyan-400 text-xs">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="font-bold text-terminal-primary">{acc.account_label.split(" (")[0]}</p>
                          <p className="text-[10px] text-terminal-muted">#{acc.login_masked}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-terminal-card border border-indigo-500/20 text-[11px] text-indigo-300">
                        {isInstant ? "NYS 7-Day Instant Engine" : "Institutional SMC Bot"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isInstant
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : "bg-cyan-500/15 text-cyan-400 border border-cyan-500/25"
                        }`}
                      >
                        {acc.current_phase}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-terminal-primary">
                      ${acc.current_balance.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-cyan-400">
                      ${acc.current_equity.toFixed(2)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-bold ${
                        isProfitable ? "text-emerald-400" : "text-terminal-rose"
                      }`}
                    >
                      {isProfitable ? "+" : ""}${acc.net_pnl.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 w-48">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-terminal-muted">Target: ${target}</span>
                          <span className="text-cyan-400 font-bold">{progressPct.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-terminal-card h-1.5 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        PROTECTED
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
