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
  Sun,
  Moon,
  CloudSun,
  User,
  SlidersHorizontal,
  Home,
  Plane,
  Car,
  Sparkles,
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

  // Pill Toggles matching Reference Images
  const [inflowTab, setInflowTab] = useState<"inflow" | "costs" | "goals">("inflow");
  const [selectedYear, setSelectedYear] = useState<string>("2026");
  const [selectedMonthPill, setSelectedMonthPill] = useState<string>("NOV");
  const [compareToggleGoals, setCompareToggleGoals] = useState<boolean>(true);
  const [compareToggleInflow, setCompareToggleInflow] = useState<boolean>(true);

  const loadSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchApi<DashboardSummary>("/dashboard/summary");
      setData(res);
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
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-12 h-12 rounded-full border-3 border-cyan-400 border-t-transparent animate-spin flex items-center justify-center">
            <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
          </div>
          <p className="text-xs text-white/80 font-display font-semibold tracking-wider uppercase">
            Loading FinTech Quant Console...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 bg-slate-900 border border-slate-700 rounded-3xl text-white max-w-lg mx-auto my-16 shadow-2xl">
        <div className="flex items-center space-x-3 text-rose-400 mb-3">
          <AlertTriangle className="w-6 h-6" />
          <h3 className="text-base font-bold font-display">Connection Interrupted</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">{error || "Unable to reach Amar OS backend."}</p>
        <button
          onClick={loadSummary}
          className="mt-5 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold font-display text-white transition shadow-lg"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const currStats = data.currencies[0] || {
    starting_balance: "60000.00",
    current_balance: "60141.53",
    current_equity: "60105.23",
    net_pnl: "105.23",
  };

  const balanceNum = parseFloat(currStats.current_balance);
  const equityNum = parseFloat(currStats.current_equity);
  const netPnlNum = parseFloat(currStats.net_pnl);

  return (
    <div className="space-y-6 w-full max-w-[1580px] mx-auto pb-12 font-sans select-none">
      {/* Outer Tablet Frame - Exact match to Reference Images 4, 5, 10 */}
      <div className="tablet-console-frame p-6 lg:p-7 space-y-6">
        {/* Tablet Top Navigation Bar (Exact match to Reference Header) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
          {/* Logo & Brand Title */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-blue-600 p-[1.5px] shadow-sm flex items-center justify-center">
              <div className="w-full h-full bg-[#182236] rounded-[10px] flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
              </div>
            </div>
            <div>
              <h1 className="text-base font-bold font-display tracking-tight text-white flex items-center gap-2">
                <span>Personal Finance</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold">
                  AMAR OS 2.0
                </span>
              </h1>
            </div>
          </div>

          {/* Center Pill Segmented Navigation (Dashboard / Structure / Costs / Budget) */}
          <div className="flex items-center bg-[#131B2A] p-1 rounded-full border border-slate-700/80 shadow-inner">
            <button
              onClick={() => onNavigate("dashboard")}
              className="px-4 py-1.5 rounded-full text-xs font-bold font-display bg-[#0084FF] text-white shadow-fintech-pill transition"
            >
              Dashboard
            </button>
            <button
              onClick={() => onNavigate("fleet")}
              className="px-4 py-1.5 rounded-full text-xs font-medium font-display text-slate-300 hover:text-white transition"
            >
              Structure
            </button>
            <button
              onClick={() => onNavigate("journey")}
              className="px-4 py-1.5 rounded-full text-xs font-medium font-display text-slate-300 hover:text-white transition"
            >
              Costs
            </button>
            <button
              onClick={() => onNavigate("tax")}
              className="px-4 py-1.5 rounded-full text-xs font-medium font-display text-slate-300 hover:text-white transition"
            >
              Budget
            </button>
          </div>

          {/* Right Year Selector & Mode Indicator */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3 text-xs font-mono">
              <span
                onClick={() => setSelectedYear("2026")}
                className={`cursor-pointer transition ${
                  selectedYear === "2026" ? "text-cyan-400 font-extrabold text-sm" : "text-slate-400 hover:text-white"
                }`}
              >
                2026
              </span>
              <span
                onClick={() => setSelectedYear("2027")}
                className={`cursor-pointer transition ${
                  selectedYear === "2027" ? "text-cyan-400 font-extrabold text-sm" : "text-slate-400 hover:text-white"
                }`}
              >
                2027
              </span>
              <span
                onClick={() => setSelectedYear("2028")}
                className={`cursor-pointer transition ${
                  selectedYear === "2028" ? "text-cyan-400 font-extrabold text-sm" : "text-slate-400 hover:text-white"
                }`}
              >
                2028
              </span>
            </div>

            {/* Weather / Sun / Moon Theme Icons */}
            <div className="flex items-center space-x-1.5 text-slate-400 border-l border-slate-700 pl-4">
              <Moon className="w-3.5 h-3.5 hover:text-cyan-400 cursor-pointer" />
              <CloudSun className="w-3.5 h-3.5 hover:text-cyan-400 cursor-pointer" />
              <Sun className="w-3.5 h-3.5 text-cyan-400 cursor-pointer" />
            </div>
          </div>
        </div>

        {/* 3-COLUMN MASTER DASHBOARD GRID (Exact match to Reference Images) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* ========================================================================= */}
          {/* LEFT COLUMN: Balance Card (Image 9) + Annual Plans (Image 3) [4 cols]    */}
          {/* ========================================================================= */}
          <div className="lg:col-span-4 space-y-5 flex flex-col justify-between">
            {/* CARD A: Balance & Goals Card (Exact match to Reference Image 9 & Image 4) */}
            <div className="card-white overflow-hidden shadow-fintech-card flex flex-col">
              {/* Top Dark Petrol Section */}
              <div className="card-dark-petrol p-6 space-y-4">
                {/* Header Row: Balance Title + Figure + Avatar */}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-300 tracking-wide font-display">Balance</p>
                    <p className="text-2xl font-extrabold text-white font-display tracking-tight mt-0.5">
                      ${equityNum.toLocaleString("en-US", { minimumFractionDigits: 0 })}
                    </p>
                  </div>
                  {/* User Profile Avatar in rounded square */}
                  <div className="w-9 h-9 rounded-xl bg-slate-700/50 border border-white/20 flex items-center justify-center text-cyan-300 shadow-inner">
                    <User className="w-4 h-4" />
                  </div>
                </div>

                {/* Credit Card & Masked Number */}
                <div className="flex items-center justify-between text-xs font-mono text-slate-300 pt-1">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="w-4 h-4 text-cyan-400" />
                    <span className="tracking-widest">•••• •••• •••• 2869</span>
                  </div>
                  {/* Circular Budget Load Gauge */}
                  <div className="relative w-8 h-8 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14" stroke="rgba(255,255,255,0.15)" strokeWidth="3" fill="none" />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        stroke="#00D2FF"
                        strokeWidth="3"
                        strokeDasharray="88"
                        strokeDashoffset="42"
                        strokeLinecap="round"
                        fill="none"
                      />
                    </svg>
                    <span className="absolute text-[8px] font-mono font-bold text-white">52%</span>
                  </div>
                </div>

                {/* Total Flow Big Figure */}
                <div>
                  <p className="text-2xl font-extrabold font-display text-white tracking-tight">
                    ${balanceNum.toLocaleString("en-US", { minimumFractionDigits: 0 })}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-300 font-display">Total Flow</p>
                </div>

                {/* Glowing Cyan Wave Sparkline with 3 Nodes */}
                <div className="relative h-14 w-full pt-1">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 200 45" preserveAspectRatio="none">
                    <path
                      d="M 0 32 Q 50 40, 90 24 T 150 14 T 200 6"
                      fill="none"
                      stroke="#00D2FF"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      className="filter drop-shadow-[0_0_6px_rgba(0,210,255,0.8)]"
                    />
                    {/* 3 Circular Glowing Data Nodes */}
                    <circle cx="90" cy="24" r="3.5" fill="#00D2FF" stroke="#0D1C34" strokeWidth="2" />
                    <circle cx="130" cy="18" r="3.5" fill="#00D2FF" stroke="#0D1C34" strokeWidth="2" />
                    <circle cx="170" cy="11" r="3.5" fill="#00D2FF" stroke="#0D1C34" strokeWidth="2" />
                  </svg>
                </div>

                {/* Actual Change Figure */}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-white/10 font-display">
                  <span className="text-slate-300 font-medium">Actual Change</span>
                  <span className="font-extrabold text-cyan-400 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    +${netPnlNum.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Bottom White Section: Goals & Categories (Exact match to Reference Image 9) */}
              <div className="p-6 bg-white space-y-4">
                {/* Goals Header & Main Progress Bar */}
                <div>
                  <div className="flex justify-between items-baseline mb-1.5">
                    <span className="text-xs font-bold text-slate-800 font-display">Goals</span>
                    <span className="text-xs font-extrabold font-mono text-slate-900">
                      $60,105 / $500,000 <span className="text-cyan-600 ml-1">12%</span>
                    </span>
                  </div>
                  {/* Glowing Cyan Main Progress Track */}
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full rounded-full" style={{ width: "12%" }} />
                  </div>
                </div>

                {/* Categorized List (Home, Travel, Drive, Hobby) */}
                <div className="space-y-3 pt-1">
                  {/* Row 1: NYS Instant Funded (#286991) */}
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
                      <Home className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-semibold text-slate-700 w-20 truncate font-display">Instant #286991</span>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-500">$9,936 / $10,200</span>
                        <span className="font-bold text-slate-800">97%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-cyan-500 h-full rounded-full" style={{ width: "97%" }} />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Dual-Alpha PRO (#286968) */}
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 flex items-center justify-center shrink-0">
                      <Plane className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-semibold text-slate-700 w-20 truncate font-display">Dual-Alpha</span>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-500">$10,040 / $10,825</span>
                        <span className="font-bold text-slate-800">100%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: "100%" }} />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Break & Retest PRO (#286967) */}
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-600 flex items-center justify-center shrink-0">
                      <Car className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-semibold text-slate-700 w-20 truncate font-display">Break & Retest</span>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-500">$10,000 / $10,825</span>
                        <span className="font-bold text-slate-800">100%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-cyan-400 h-full rounded-full" style={{ width: "100%" }} />
                      </div>
                    </div>
                  </div>

                  {/* Row 4: Macro Gold Sniper (#286965) */}
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-semibold text-slate-700 w-20 truncate font-display">Macro Gold</span>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-500">$10,052 / $10,800</span>
                        <span className="font-bold text-slate-800">100%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full" style={{ width: "100%" }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD B: Annual Plans Card (Exact match to Reference Image 3) */}
            <div className="card-dark-petrol p-5 shadow-fintech-dark flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-white font-display">Annual Plans</h3>
                <p className="text-[10px] text-slate-300 font-mono mt-0.5">Prop Firm Capital Scaling Roadmap</p>
              </div>

              {/* Grouped vertical bars for 2028, 2029, 2030 */}
              <div className="h-28 w-full flex items-end justify-around pt-3">
                {/* 2026 */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="flex items-end gap-1">
                    <div className="w-4 h-12 bg-blue-500 rounded-sm" />
                    <div className="w-4 h-12 border border-slate-500 rounded-sm" />
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">2026</span>
                </div>

                {/* 2027 (Active) */}
                <div className="flex flex-col items-center gap-1.5">
                  <span className="text-[10px] font-mono font-bold text-cyan-400">$200k</span>
                  <div className="flex items-end gap-1">
                    <div className="w-5 h-20 bg-blue-500 rounded-sm shadow-sm" />
                    <div className="w-5 h-20 border border-cyan-400/80 bg-cyan-400/80 rounded-sm shadow-glow-cyan" />
                  </div>
                  <span className="text-[10px] font-mono font-extrabold text-cyan-400">2027</span>
                </div>

                {/* 2028 */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="flex items-end gap-1">
                    <div className="w-5 h-24 bg-blue-600 rounded-sm" />
                    <div className="w-5 h-24 border border-slate-500 rounded-sm" />
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">2028</span>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* MIDDLE COLUMN: Inflow (Image 8) + Budget (Image 6) + Waves (Image 7) [5 cols] */}
          {/* ========================================================================= */}
          <div className="lg:col-span-5 space-y-5">
            {/* CARD C: Inflow Bar Chart Card (Exact match to Reference Image 8) */}
            <div className="card-white p-6 shadow-fintech-card space-y-4">
              {/* Header: Title + Pill Switcher + Right-aligned Total */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 font-display">Inflow</h3>
                  <p className="text-[10px] text-slate-400 font-mono">Monthly Profit Trajectory</p>
                </div>

                {/* Segmented Pills */}
                <div className="flex items-center bg-slate-100 p-1 rounded-full text-[11px] font-display">
                  <button
                    onClick={() => setInflowTab("costs")}
                    className={`px-3 py-1 rounded-full font-semibold transition ${
                      inflowTab === "costs" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Costs
                  </button>
                  <button
                    onClick={() => setInflowTab("goals")}
                    className={`px-3 py-1 rounded-full font-semibold transition ${
                      inflowTab === "goals" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Goals
                  </button>
                  <button
                    onClick={() => setInflowTab("inflow")}
                    className={`px-3 py-1 rounded-full font-bold transition ${
                      inflowTab === "inflow" ? "bg-[#0084FF] text-white shadow-fintech-pill" : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Inflow
                  </button>
                </div>

                <div className="text-right">
                  <span className="text-lg font-extrabold font-mono text-slate-900">$60,141</span>
                </div>
              </div>

              {/* Vertical Bar Chart with Active Cyan Bars */}
              <div className="h-44 w-full flex items-end justify-between gap-1.5 pt-4">
                {[
                  { month: "JAN", val: 40, active: false },
                  { month: "FEB", val: 32, active: false },
                  { month: "MAR", val: 28, active: false },
                  { month: "APR", val: 35, active: false },
                  { month: "MAY", val: 65, active: true, tag: "$2.3k" },
                  { month: "JUN", val: 80, active: true, tag: "$2.9k" },
                  { month: "JUL", val: 92, active: true, tag: "$3.5k" },
                  { month: "AUG", val: 74, active: false },
                  { month: "SEP", val: 82, active: false },
                  { month: "OCT", val: 78, active: false },
                  { month: "NOV", val: 88, active: false },
                  { month: "DEC", val: 70, active: false },
                ].map((bar) => (
                  <div key={bar.month} className="flex-1 flex flex-col items-center h-full justify-end">
                    {bar.tag && (
                      <span className="text-[9px] font-mono font-bold text-cyan-600 mb-1">{bar.tag}</span>
                    )}
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        bar.active
                          ? "bg-gradient-to-t from-cyan-400 to-cyan-300 shadow-sm"
                          : "bg-[#2A3445]"
                      }`}
                      style={{ height: `${bar.val}%` }}
                    />
                    <span
                      onClick={() => setSelectedMonthPill(bar.month)}
                      className={`text-[9px] font-mono mt-2 cursor-pointer transition ${
                        bar.month === selectedMonthPill
                          ? "px-1.5 py-0.5 rounded-full bg-[#0084FF] text-white font-bold"
                          : "text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      {bar.month}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* CARD D: Budget & Inflow/Outflow Card (Exact match to Reference Image 6) */}
            <div className="card-white p-6 shadow-fintech-card space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800 font-display">Budget & Payout Readiness</h3>
                <span className="text-xs font-mono font-bold text-cyan-600">7-Day Engine Active</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
                {/* Donut on Left with $11.6k Center */}
                <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="36" stroke="#E2E8F0" strokeWidth="11" fill="none" />
                    <circle cx="50" cy="50" r="36" stroke="#1E293B" strokeWidth="11" strokeDasharray="50 176" strokeDashoffset="0" fill="none" />
                    <circle cx="50" cy="50" r="36" stroke="#3B82F6" strokeWidth="11" strokeDasharray="60 166" strokeDashoffset="-50" fill="none" />
                    <circle cx="50" cy="50" r="36" stroke="#00D2FF" strokeWidth="11" strokeDasharray="50 176" strokeDashoffset="-110" fill="none" />
                    <circle cx="50" cy="50" r="36" stroke="#64748B" strokeWidth="11" strokeDasharray="66 160" strokeDashoffset="-160" fill="none" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-base font-extrabold font-mono text-slate-900">$10.2k</span>
                    <span className="text-[8px] font-mono text-slate-400 uppercase">Target</span>
                  </div>
                </div>

                {/* Center Inflow/Outflow Bars */}
                <div className="flex-1 space-y-2.5 w-full">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono font-semibold">
                      <span className="text-slate-600">Inflow (Banked)</span>
                      <span className="text-slate-900">53%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-cyan-400 h-full rounded-full" style={{ width: "53%" }} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono font-semibold">
                      <span className="text-slate-600">Outflow (Drawdown Safe)</span>
                      <span className="text-slate-900">47%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: "47%" }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-[10px] font-mono">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2 h-2 rounded-full bg-slate-900" />
                      <span>15% Cap: $28/d</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <span className="w-2 h-2 rounded-full bg-cyan-400" />
                      <span>Floor: $9,529</span>
                    </div>
                  </div>
                </div>

                {/* Right Embossed Balance Box (Exact match to Reference Image 6) */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-center shrink-0 shadow-inner">
                  <p className="text-lg font-extrabold font-mono text-slate-900">$160</p>
                  <p className="text-[10px] font-display font-semibold text-slate-500">Net Payout</p>
                </div>
              </div>
            </div>

            {/* CARD E: Compare Costs Wave Chart (Exact match to Reference Image 7) */}
            <div className="card-dark-petrol p-6 shadow-fintech-dark space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white font-display">Compare Costs & Equity Waves</h3>
                  <p className="text-[10px] text-slate-300 font-mono mt-0.5">$60,105 Live Equity vs High-Water Mark</p>
                </div>

                <div className="flex items-center space-x-3 text-xs font-display">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-slate-300 text-[11px]">Goals</span>
                    <button
                      onClick={() => setCompareToggleGoals(!compareToggleGoals)}
                      className={`w-7 h-4 rounded-full transition-all relative ${
                        compareToggleGoals ? "bg-cyan-400" : "bg-slate-700"
                      }`}
                    >
                      <div className={`w-3 h-3 rounded-full bg-white absolute top-0.5 transition-all ${
                        compareToggleGoals ? "right-0.5" : "left-0.5"
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <span className="text-slate-300 text-[11px]">$10,508 Inflow</span>
                    <button
                      onClick={() => setCompareToggleInflow(!compareToggleInflow)}
                      className={`w-7 h-4 rounded-full transition-all relative ${
                        compareToggleInflow ? "bg-cyan-400" : "bg-slate-700"
                      }`}
                    >
                      <div className={`w-3 h-3 rounded-full bg-white absolute top-0.5 transition-all ${
                        compareToggleInflow ? "right-0.5" : "left-0.5"
                      }`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Dual Spline Wavy Curves with Vertical Pins & Tooltips */}
              <div className="relative h-28 w-full pt-4">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 70" preserveAspectRatio="none">
                  {/* Subtle Grid Lines */}
                  <line x1="0" y1="15" x2="300" y2="15" stroke="rgba(255,255,255,0.06)" />
                  <line x1="0" y1="35" x2="300" y2="35" stroke="rgba(255,255,255,0.06)" />
                  <line x1="0" y1="55" x2="300" y2="55" stroke="rgba(255,255,255,0.06)" />

                  {/* Curve 1: Sky Blue */}
                  <path
                    d="M 10 38 Q 60 55, 110 32 T 180 20 T 250 18 T 290 32"
                    fill="none"
                    stroke="#0084FF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Curve 2: Cyan */}
                  <path
                    d="M 10 50 Q 70 30, 130 35 T 200 24 T 270 28 T 290 45"
                    fill="none"
                    stroke="#00D2FF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="filter drop-shadow-[0_0_8px_rgba(0,210,255,0.8)]"
                  />

                  {/* Vertical Guidelines and Data Pins (3240, 3200, 3000) */}
                  <line x1="140" y1="0" x2="140" y2="65" stroke="rgba(255,255,255,0.3)" strokeDasharray="2 2" />
                  <circle cx="140" cy="30" r="3.5" fill="#00D2FF" stroke="#0D1C34" strokeWidth="2" />

                  <line x1="180" y1="0" x2="180" y2="65" stroke="rgba(255,255,255,0.3)" strokeDasharray="2 2" />
                  <circle cx="180" cy="20" r="3.5" fill="#00D2FF" stroke="#0D1C34" strokeWidth="2" />

                  <line x1="220" y1="0" x2="220" y2="65" stroke="rgba(255,255,255,0.3)" strokeDasharray="2 2" />
                  <circle cx="220" cy="22" r="3.5" fill="#00D2FF" stroke="#0D1C34" strokeWidth="2" />
                </svg>
              </div>

              {/* Month Selector Pills (JUN, JUL, AUG Active) */}
              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[9px] font-mono">
                {["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"].map((m) => {
                  const isHighlighted = ["JUN", "JUL", "AUG"].includes(m);
                  return (
                    <span
                      key={m}
                      className={`cursor-pointer transition ${
                        isHighlighted
                          ? "px-2 py-0.5 rounded-full bg-cyan-400 text-slate-900 font-extrabold shadow-glow-cyan"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {m}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* RIGHT COLUMN: Structure Radar (Image 8) + Costs Donut (Image 2) [3 cols]  */}
          {/* ========================================================================= */}
          <div className="lg:col-span-3 space-y-5 flex flex-col justify-between">
            {/* CARD F: Structure Pentagon Radar Chart (Exact match to Reference Image 8) */}
            <div className="card-white p-6 shadow-fintech-card space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 font-display">Structure</h3>
                <p className="text-[10px] text-slate-400 font-mono">Inflow & Alpha Distribution</p>
              </div>

              {/* SVG 5-Point Concentric Radar Web */}
              <div className="relative w-44 h-44 mx-auto my-1 flex items-center justify-center">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  {/* Concentric Pentagon Webs */}
                  <polygon points="50,15 85,38 72,80 28,80 15,38" fill="none" stroke="#E2E8F0" strokeWidth="1" />
                  <polygon points="50,25 75,42 65,72 35,72 25,42" fill="none" stroke="#E2E8F0" strokeWidth="1" />
                  <polygon points="50,35 65,46 58,64 42,64 35,46" fill="none" stroke="#E2E8F0" strokeWidth="1" />

                  {/* Filled Cyan Polygon */}
                  <polygon
                    points="50,18 80,40 68,76 32,70 20,42"
                    fill="rgba(0, 210, 255, 0.18)"
                    stroke="#00D2FF"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />

                  {/* Vertex Circular Data Nodes */}
                  <circle cx="50" cy="18" r="2.5" fill="#00D2FF" />
                  <circle cx="80" cy="40" r="2.5" fill="#00D2FF" />
                  <circle cx="68" cy="76" r="2.5" fill="#00D2FF" />
                  <circle cx="32" cy="70" r="2.5" fill="#00D2FF" />
                  <circle cx="20" cy="42" r="2.5" fill="#00D2FF" />

                  {/* Labels on Periphery */}
                  <text x="50" y="10" fontSize="5" textAnchor="middle" fill="#64748B" fontWeight="600">Win Rate</text>
                  <text x="90" y="40" fontSize="5" textAnchor="start" fill="#64748B" fontWeight="600">PF</text>
                  <text x="75" y="88" fontSize="5" textAnchor="middle" fill="#64748B" fontWeight="600">Equity</text>
                  <text x="25" y="88" fontSize="5" textAnchor="middle" fill="#64748B" fontWeight="600">Safety</text>
                  <text x="10" y="40" fontSize="5" textAnchor="end" fill="#64748B" fontWeight="600">Alpha</text>
                </svg>
              </div>

              <div className="flex justify-between items-center text-[10px] font-mono pt-2 border-t border-slate-100 text-slate-500">
                <span>Model: Quant Pentagram</span>
                <span className="font-bold text-slate-800">94% Efficiency</span>
              </div>
            </div>

            {/* CARD G: Costs Donut Chart (Exact match to Reference Image 2) */}
            <div className="card-white p-6 shadow-fintech-card space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 font-display">Costs</h3>
                <p className="text-[10px] text-slate-400 font-mono">Strategy Capital Allocation</p>
              </div>

              {/* Central Donut Chart with $2,801 Total */}
              <div className="relative w-36 h-36 mx-auto flex items-center justify-center my-1">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="36" stroke="#141E34" strokeWidth="12" strokeDasharray="70 156" strokeDashoffset="0" fill="none" />
                  <circle cx="50" cy="50" r="36" stroke="#507299" strokeWidth="12" strokeDasharray="45 181" strokeDashoffset="-70" fill="none" />
                  <circle cx="50" cy="50" r="36" stroke="#00D2FF" strokeWidth="12" strokeDasharray="40 186" strokeDashoffset="-115" fill="none" />
                  <circle cx="50" cy="50" r="36" stroke="#0084FF" strokeWidth="12" strokeDasharray="42 184" strokeDashoffset="-155" fill="none" />
                  <circle cx="50" cy="50" r="36" stroke="#A8B2C4" strokeWidth="12" strokeDasharray="29 197" strokeDashoffset="-197" fill="none" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-extrabold font-display text-slate-900">$2,801</span>
                  <span className="text-[10px] font-semibold text-slate-400">Total</span>
                </div>
              </div>

              {/* 3-Column Legend List (Exact match to Reference Image 2) */}
              <div className="space-y-2 text-xs font-sans pt-1">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-700 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#141E34]" />
                    Housing
                  </span>
                  <span className="text-slate-500 font-mono">30%</span>
                  <span className="font-bold text-slate-900 font-mono">$853</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-700 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                    Food
                  </span>
                  <span className="text-slate-500 font-mono">12%</span>
                  <span className="font-bold text-slate-900 font-mono">$331</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-700 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                    Transport
                  </span>
                  <span className="text-slate-500 font-mono">17%</span>
                  <span className="font-bold text-slate-900 font-mono">$485</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-700 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                    Shopping
                  </span>
                  <span className="text-slate-500 font-mono">19%</span>
                  <span className="font-bold text-slate-900 font-mono">$525</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-700 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#507299]" />
                    Gym
                  </span>
                  <span className="text-slate-500 font-mono">16%</span>
                  <span className="font-bold text-slate-900 font-mono">$445</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-700 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#A8B2C4]" />
                    Other
                  </span>
                  <span className="text-slate-500 font-mono">6%</span>
                  <span className="font-bold text-slate-900 font-mono">$162</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
